/*
============================================================

	Package dto — Data Transfer Object untuk request HTTP plus
	helper pensanitasi input (id, rentang tanggal).

	Dipisahkan dari model supaya bentuk payload (yang jadi kontrak
	API) bisa berubah tanpa menyentuh tabel database, dan supaya
	input mentah tidak pernah lolos ke query sebelum divalidasi.
	============================================================
*/
package dto

import (
	"fmt"
	"strconv"
	"strings"
	"time"

	"example.com/simplepos/internal/apperr"
)

/* ---------- Auth ---------- */

// LoginRequest adalah payload POST /api/v1/auth/login.
type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

/* ---------- Kategori ---------- */

// CreateCategoryRequest adalah payload POST /api/v1/categories.
type CreateCategoryRequest struct {
	Name string `json:"name" binding:"required,max=100"`
}

// UpdateCategoryRequest adalah payload PUT /api/v1/categories/:id.
type UpdateCategoryRequest struct {
	Name string `json:"name" binding:"required,max=100"`
}

/* ---------- Produk ---------- */

// CreateProductRequest adalah payload POST /api/v1/products.
// CategoryID/ImageURL pointer: keduanya boleh tidak dikirim
// (kategori boleh kosong, gambar belum ada).
type CreateProductRequest struct {
	CategoryID *uint   `json:"category_id"`
	Barcode    string  `json:"barcode" binding:"required,max=64"`
	Name       string  `json:"name" binding:"required,max=150"`
	Price      float64 `json:"price"`
	Stock      int     `json:"stock"`
	ImageURL   *string `json:"image_url" binding:"omitempty,max=255"`
}

// UpdateProductRequest adalah payload PUT /api/v1/products/:id.
// Semua field pointer = boleh dikirim sebagian; field yang tidak
// dikirim tetap dipertahankan nilainya (perilaku PATCH di balik PUT).
type UpdateProductRequest struct {
	CategoryID *uint    `json:"category_id"`
	Barcode    *string  `json:"barcode"`
	Name       *string  `json:"name"`
	Price      *float64 `json:"price"`
	Stock      *int     `json:"stock"`
	ImageURL   *string  `json:"image_url"`
}

// ListProductQuery adalah query string GET /api/v1/products.
// Normalisasi page/limit dilakukan di service (bukan di sini)
// supaya aturan bisnis tetap berada di satu tempat.
type ListProductQuery struct {
	Search     string `form:"search"`
	CategoryID uint   `form:"category_id"`
	Page       int    `form:"page"`
	Limit      int    `form:"limit"`
}

/* ---------- Transaksi ---------- */

// CheckoutItemRequest adalah satu baris keranjang pada checkout.
type CheckoutItemRequest struct {
	ProductID uint `json:"product_id" binding:"required"`
	Quantity  int  `json:"quantity" binding:"required"`
}

// CheckoutRequest adalah payload POST /api/v1/transaksi.
// Total TIDAK dikirim klien — total dihitung server dari harga di
// database agar tidak bisa dimanipulasi lewat request.
type CheckoutRequest struct {
	PaymentMethod string                `json:"payment_method" binding:"required,oneof=cash qris"`
	CashReceived  float64               `json:"cash_received"`
	Items         []CheckoutItemRequest `json:"items" binding:"required"`
}

// TransactionListQuery adalah query string GET /api/v1/transactions.
type TransactionListQuery struct {
	StartDate string `form:"start_date"`
	EndDate   string `form:"end_date"`
	Page      int    `form:"page"`
	Limit     int    `form:"limit"`
}

/* ---------- Laporan ---------- */

// DateRangeQuery adalah query string rentang tanggal laporan.
type DateRangeQuery struct {
	StartDate string `form:"start_date"`
	EndDate   string `form:"end_date"`
}

// ExportQuery adalah query string GET /api/v1/reports/export.
type ExportQuery struct {
	Format        string `form:"format"`
	StartDate     string `form:"start_date"`
	EndDate       string `form:"end_date"`
	PaymentMethod string `form:"payment_method"`
}

/* ---------- Helper pensanitasi input ---------- */

// DateRange adalah rentang tanggal hasil sanitasi. End bersifat
// EKSKLUSIF (tengah malam setelah hari terakhir) agar perbandingan
// `created_at < End` tidak kehilangan transaksi pada detik-detik
// terakhir hari terakhir.
type DateRange struct {
	Start time.Time
	End   time.Time // eksklusif
}

// EndInclusive mengembalikan hari terakhir (untuk nama file laporan).
func (r DateRange) EndInclusive() time.Time {
	return r.End.AddDate(0, 0, -1)
}

// ParseDateRange membaca start_date & end_date berformat YYYY-MM-DD.
// Nilai rusak menghasilkan apperr.ErrValidation (422) dan TIDAK
// pernah diteruskan ke query. Bila salah satu kosong dipakai default
// 7 hari terakhir — query agregasi tidak pernah berjalan tanpa batas.
func ParseDateRange(startRaw, endRaw string) (DateRange, error) {
	const layout = "2006-01-02"

	end := time.Now()
	if endRaw != "" {
		v, err := time.Parse(layout, endRaw)
		if err != nil {
			return DateRange{}, fmt.Errorf("%w: end_date harus berformat YYYY-MM-DD", apperr.ErrValidation)
		}
		end = v
	}

	start := end.AddDate(0, 0, -6) // default: 7 hari terakhir (end ikut dihitung)
	if startRaw != "" {
		v, err := time.Parse(layout, startRaw)
		if err != nil {
			return DateRange{}, fmt.Errorf("%w: start_date harus berformat YYYY-MM-DD", apperr.ErrValidation)
		}
		start = v
	}
	if start.After(end) {
		return DateRange{}, fmt.Errorf("%w: start_date tidak boleh setelah end_date", apperr.ErrValidation)
	}

	return DateRange{Start: start, End: end.AddDate(0, 0, 1)}, nil
}

// ParseID mengubah path parameter :id menjadi uint.
// Input bukan angka → 422, bukan diteruskan ke query.
func ParseID(raw string) (uint, error) {
	n, err := strconv.ParseUint(strings.TrimSpace(raw), 10, 32)
	if err != nil || n == 0 {
		return 0, fmt.Errorf("%w: id tidak valid", apperr.ErrValidation)
	}
	return uint(n), nil
}
