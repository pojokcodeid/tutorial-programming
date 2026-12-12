/*
============================================================

	Package service (transaction) — logika bisnis transaksi kasir,
	termasuk checkout ACID yang menjadi inti bab ini.

	Service bertindak sebagai KOORDINATOR transaksi database:
	ia yang memanggil Begin, menentukan urutan lock → cek stok →
	kurangi stok → insert → COMMIT, sementara repository hanya
	menyediakan statement SQL yang dijalankan di dalamnya.
	============================================================
*/
package service

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"math/big"
	"strings"
	"time"

	"example.com/simplepos/internal/apperr"
	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/model"
	"example.com/simplepos/internal/repository"
)

// TransactionListFilter adalah kriteria daftar transaksi.
type TransactionListFilter struct {
	Start  time.Time // inklusif
	End    time.Time // eksklusif
	UserID uint      // 0 = semua pengguna (admin)
	Page   int
	Limit  int
}

// TransactionPage membungkus daftar transaksi + pagination
// (bentuk JSON persis {items,total,page,limit}).
type TransactionPage struct {
	Items []model.Transaction `json:"items"`
	Total int64               `json:"total"`
	Page  int                 `json:"page"`
	Limit int                 `json:"limit"`
}

// TransactionService adalah kontrak layanan transaksi.
type TransactionService interface {
	// Checkout memproses keranjang secara ACID dan mengembalikan
	// transaksi lengkap (beserta items) untuk dicetak ke struk.
	Checkout(ctx context.Context, userID uint, in dto.CheckoutRequest) (*model.Transaction, error)
	List(ctx context.Context, f TransactionListFilter) (*TransactionPage, error)
	Get(ctx context.Context, id uint) (*model.Transaction, error)
}

type transactionService struct {
	transactions repository.TransactionRepository
}

// NewTransactionService membuat TransactionService dengan repository-nya.
func NewTransactionService(transactions repository.TransactionRepository) TransactionService {
	return &transactionService{transactions: transactions}
}

/* ---------- Checkout ACID ---------- */

func (s *transactionService) Checkout(ctx context.Context, userID uint, in dto.CheckoutRequest) (*model.Transaction, error) {
	if len(in.Items) == 0 {
		return nil, fmt.Errorf("%w: minimal satu produk harus ada di keranjang", apperr.ErrValidation)
	}
	if in.PaymentMethod != model.PaymentCash && in.PaymentMethod != model.PaymentQRIS {
		return nil, fmt.Errorf("%w: metode pembayaran harus cash atau qris", apperr.ErrValidation)
	}
	if in.CashReceived < 0 {
		return nil, fmt.Errorf("%w: uang diterima tidak boleh negatif", apperr.ErrValidation)
	}

	// Satu transaksi database untuk SELURUH checkout: semua baris
	// berubah bersama-sama atau tidak sama sekali.
	tx, err := s.transactions.Begin(ctx)
	if err != nil {
		return nil, err
	}
	// Rollback otomatis bila fungsi keluar sebelum COMMIT (galat,
	// stok kurang, dst). Setelah COMMIT, pemanggilan kedua hanya
	// mengembalikan sql.ErrTxDone dan aman diabaikan.
	defer tx.Rollback()

	var total float64
	items := make([]model.TransactionItem, 0, len(in.Items))

	for _, req := range in.Items {
		if req.Quantity < 1 {
			return nil, fmt.Errorf("%w: jumlah beli produk id %d minimal 1",
				apperr.ErrValidation, req.ProductID)
		}

		// SELECT ... FOR UPDATE mengunci baris produk sampai COMMIT/ROLLBACK:
		// kasir lain harus menunggu, sehingga stok terakhir tidak bisa
		// terjual dua kali (race condition).
		p, err := s.transactions.LockProduct(ctx, tx, req.ProductID)
		if err != nil {
			if errors.Is(err, repository.ErrNotFound) {
				return nil, fmt.Errorf("%w: produk id %d tidak ditemukan",
					apperr.ErrValidation, req.ProductID)
			}
			return nil, err
		}

		if p.Stock < req.Quantity {
			// Kekurangan stok → ROLLBACK lewat defer: pengurusan stok
			// baris-baris sebelumnya ikut dibatalkan, lalu balas 422.
			return nil, fmt.Errorf("%w: stok %s kurang (tersisa %d, diminta %d)",
				apperr.ErrValidation, p.Name, p.Stock, req.Quantity)
		}
		if err := s.transactions.DecrementStock(ctx, tx, p.ID, req.Quantity); err != nil {
			return nil, err
		}

		// Harga diambil dari HASIL LOCK (harga database saat ini),
		// bukan dari request — total tidak bisa dimanipulasi klien.
		subtotal := round2(p.Price * float64(req.Quantity))
		total = round2(total + subtotal)
		items = append(items, model.TransactionItem{
			ProductID: p.ID,
			Quantity:  req.Quantity,
			UnitPrice: p.Price, // snapshot harga jual saat ini
			Subtotal:  subtotal,
		})
	}

	// Pembayaran tunai wajib menutup total; QRIS dianggap lunas
	// sehingga cash_received & change_amount dipaksa 0.
	txResult := &model.Transaction{
		UserID:        userID,
		TotalAmount:   total,
		PaymentMethod: in.PaymentMethod,
	}
	if in.PaymentMethod == model.PaymentCash {
		if in.CashReceived < total {
			return nil, fmt.Errorf("%w: uang diterima (%.0f) kurang dari total (%.0f)",
				apperr.ErrValidation, in.CashReceived, total)
		}
		txResult.CashReceived = round2(in.CashReceived)
		txResult.ChangeAmount = round2(in.CashReceived - total)
	}

	// Nomor invoice diulang sampai berhasil (maks 3 percobaan) bila
	// bentrok dengan nomor hari ini — UNIQUE constraint tetap penjaga
	// terakhir, dan kegagalan duplikat hanya membatalkan statement,
	// bukan seluruh transaksi, jadi aman dicoba ulang di tx yang sama.
	for attempt := 0; attempt < 3; attempt++ {
		txResult.InvoiceNumber = generateInvoice(time.Now())
		err = s.transactions.Insert(ctx, tx, txResult)
		if err == nil {
			break
		}
		if !errors.Is(err, repository.ErrDuplicate) || attempt == 2 {
			return nil, err
		}
	}

	for i := range items {
		items[i].TransactionID = txResult.ID
	}
	if err := s.transactions.InsertItems(ctx, tx, items); err != nil {
		return nil, err
	}

	if err := tx.Commit(); err != nil {
		return nil, fmt.Errorf("menutup transaksi: %w", err)
	}

	// Ambil ulang dari database: created_at & id yang asli ikut
	// terbawa, sehingga data struk sama persis dengan yang tersimpan.
	return s.transactions.FindByID(ctx, txResult.ID)
}

/* ---------- Daftar & detail ---------- */

func (s *transactionService) List(ctx context.Context, f TransactionListFilter) (*TransactionPage, error) {
	if f.Page < 1 {
		f.Page = 1
	}
	if f.Limit < 1 {
		f.Limit = 20
	}
	if f.Limit > 100 {
		f.Limit = 100
	}

	items, err := s.transactions.List(ctx, repository.TransactionFilter{
		UserID: f.UserID,
		Start:  f.Start,
		End:    f.End,
		Limit:  f.Limit,
		Offset: (f.Page - 1) * f.Limit,
	})
	if err != nil {
		return nil, err
	}
	total, err := s.transactions.Count(ctx, repository.TransactionFilter{
		UserID: f.UserID,
		Start:  f.Start,
		End:    f.End,
	})
	if err != nil {
		return nil, err
	}
	return &TransactionPage{Items: items, Total: total, Page: f.Page, Limit: f.Limit}, nil
}

func (s *transactionService) Get(ctx context.Context, id uint) (*model.Transaction, error) {
	t, err := s.transactions.FindByID(ctx, id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, fmt.Errorf("%w: transaksi id %d", apperr.ErrNotFound, id)
		}
		return nil, err
	}
	return t, nil
}

/* ---------- helper ---------- */

// invoiceAlphabet: kombinasi huruf kapital + angka (36^4 ≈ 1,7 juta)
// cukup jarang bentrok untuk skala toko, dan tetap dibatasi UNIQUE.
const invoiceAlphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

// generateInvoice menghasilkan nomor INV-YYYYMMDD-XXXX.
// Acaknya diambil dari crypto/rand (bukan math/rand) karena nomor
// invoice bersifat unik dan tidak boleh bisa ditebak.
func generateInvoice(now time.Time) string {
	var b strings.Builder
	b.WriteString("INV-")
	b.WriteString(now.Format("20060102"))
	b.WriteByte('-')
	for i := 0; i < 4; i++ {
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(invoiceAlphabet))))
		if err != nil {
			// Fallback hampir tidak mungkin terjadi; pakai indeks waktu
			// agar fungsi tetap menghasilkan nomor (UNIQUE masih menjaga).
			n = big.NewInt(int64(now.UnixNano() % int64(len(invoiceAlphabet))))
		}
		b.WriteByte(invoiceAlphabet[n.Int64()])
	}
	return b.String()
}
