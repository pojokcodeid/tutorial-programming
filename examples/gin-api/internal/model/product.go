/*
============================================================

	Package model (lanjutan) — entitas Product.
	============================================================
*/
package model

import "time"

// Status produk yang diizinkan.
const (
	ProductActive   = "active"
	ProductInactive = "inactive"
)

// Product merepresentasikan baris pada tabel `products`.
type Product struct {
	ID          int64     `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Price       int64     `json:"price"` // Rupiah, bilangan bulat
	Stock       int       `json:"stock"`
	Status      string    `json:"status"`
	ImageURL    string    `json:"image_url,omitempty"`
	CreatedBy   int64     `json:"created_by"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}
