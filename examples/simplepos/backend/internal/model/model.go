/*
============================================================

	Package model — struct domain + konstanta enum.
	Murni representasi data (tabel & hasil agregasi) tanpa
	perilaku bisnis, sehingga aman dipakai bersama oleh semua
	lapisan: repository menulisnya, service memakainya,
	handler menyerialisasikannya ke JSON.
	============================================================
*/
package model

import "time"

// Peran pengguna (RBAC).
const (
	RoleAdmin   = "admin"
	RoleCashier = "cashier"
)

// Metode pembayaran (ENUM di database).
const (
	PaymentCash = "cash"
	PaymentQRIS = "qris"
)

// User adalah baris tabel users. PasswordHash bertag json:"-"
// agar tidak pernah ikut terkirim ke klien.
type User struct {
	ID           uint      `json:"id"`
	Name         string    `json:"name"`
	Username     string    `json:"username"`
	PasswordHash string    `json:"-"`
	Role         string    `json:"role"`
	CreatedAt    time.Time `json:"created_at"`
}

// Category adalah baris tabel categories.
type Category struct {
	ID        uint      `json:"id"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"created_at"`
}

// Product adalah baris tabel products. CategoryID/ImageURL memakai
// pointer karena kolomnya NULL di database — pointer membedakan
// "tidak ada kategori" (nil) dari "kategori id 0" (yang mustahil).
// Price memakai float64 karena DECIMAL(12,2) dipetakan driver ke
// float64; nilai rupiah selalu dibulatkan 2 desimal sebelum disimpan.
type Product struct {
	ID           uint      `json:"id"`
	CategoryID   *uint     `json:"category_id"`
	CategoryName string    `json:"category_name,omitempty"` // hasil JOIN, bukan kolom
	Barcode      string    `json:"barcode"`
	Name         string    `json:"name"`
	Price        float64   `json:"price"`
	Stock        int       `json:"stock"`
	ImageURL     *string   `json:"image_url"`
	CreatedAt    time.Time `json:"created_at"`
}

// Transaction adalah baris tabel transactions + opsional items-nya.
// CashierName diisi lewat JOIN users (tidak ada di tabel transaksi).
type Transaction struct {
	ID            uint              `json:"id"`
	InvoiceNumber string            `json:"invoice_number"`
	UserID        uint              `json:"user_id"`
	CashierName   string            `json:"cashier,omitempty"`
	TotalAmount   float64           `json:"total_amount"`
	PaymentMethod string            `json:"payment_method"`
	CashReceived  float64           `json:"cash_received"`
	ChangeAmount  float64           `json:"change_amount"`
	CreatedAt     time.Time         `json:"created_at"`
	Items         []TransactionItem `json:"items,omitempty"`
}

// TransactionItem adalah baris tabel transaction_items.
// UnitPrice adalah SNAPSHOT harga saat jual — harga produk boleh
// berubah nanti, tapi struk lama tetap menampilkan harga aslinya.
// ProductName datang dari JOIN products (nama saat ini), karena
// skema tidak menyimpan nama pada saat transaksi.
type TransactionItem struct {
	ID            uint    `json:"id"`
	TransactionID uint    `json:"transaction_id"`
	ProductID     uint    `json:"product_id"`
	ProductName   string  `json:"product_name"`
	Quantity      int     `json:"quantity"`
	UnitPrice     float64 `json:"unit_price"`
	Subtotal      float64 `json:"subtotal"`
}

/* ---------- Bentuk hasil laporan ---------- */

// ReportSummary adalah metrik ringkasan hari ini.
type ReportSummary struct {
	TodayRevenue      float64 `json:"today_revenue"`
	TodayTransactions int64   `json:"today_transactions"`
	TodayItems        int64   `json:"today_items"`
	AvgCart           float64 `json:"avg_cart"`
}

// RevenuePoint adalah satu titik tren pendapatan harian
// (dihasilkan GROUP BY DATE(created_at)).
type RevenuePoint struct {
	Date         string  `json:"date"` // "2006-01-02"
	Revenue      float64 `json:"revenue"`
	Transactions int64   `json:"transactions"`
}

// TopProduct adalah satu baris produk terlaris.
type TopProduct struct {
	Name    string  `json:"name"`
	Qty     int64   `json:"qty"`
	Revenue float64 `json:"revenue"`
}

// Charts adalah payload untuk grafik dashboard.
type Charts struct {
	Revenue     []RevenuePoint `json:"revenue"`
	TopProducts []TopProduct   `json:"top_products"`
}

// SaleRow adalah satu transaksi untuk keperluan ekspor laporan,
// lengkap dengan daftar item-nya (diasumsikan selalu ada item,
// karena checkout tidak pernah menghasilkan transaksi kosong).
type SaleRow struct {
	InvoiceNumber string
	CreatedAt     time.Time
	Cashier       string
	PaymentMethod string
	TotalAmount   float64
	Items         []SaleItem
}

// SaleItem adalah rincian produk pada satu baris ekspor.
type SaleItem struct {
	Name     string
	Quantity int
	Subtotal float64
}
