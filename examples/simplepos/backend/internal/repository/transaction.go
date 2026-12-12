/*
============================================================

	Package repository (transaction) — akses data Transaksi.

	File ini juga menyediakan "blok bata" untuk checkout ACID di
	service: Begin, LockProduct (SELECT ... FOR UPDATE), DecrementStock,
	Insert, InsertItems. Semuanya menerima *sql.Tx, sehingga urutan
	BEGIN → lock → kurangi stok → insert → COMMIT/ROLLBACK benar-benar
	berada dalam SATU transaksi database.
	============================================================
*/
package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"
	"time"

	"example.com/simplepos/internal/model"
)

// TransactionFilter adalah kriteria daftar transaksi.
type TransactionFilter struct {
	UserID uint      // 0 = semua pengguna (admin); diisi untuk kasir
	Start  time.Time // batas bawah (inklusif)
	End    time.Time // batas atas (EKSCLUSIF)
	Limit  int
	Offset int
}

// TransactionRepository adalah kontrak akses data transaksi.
type TransactionRepository interface {
	// Begin memulai transaksi database (dipakai service untuk checkout).
	Begin(ctx context.Context) (*sql.Tx, error)
	// LockProduct mengunci satu baris produk sampai transaksi selesai.
	LockProduct(ctx context.Context, tx *sql.Tx, id uint) (*model.Product, error)
	// DecrementStock mengurangi stok DI DALAM transaksi yang terkunci.
	DecrementStock(ctx context.Context, tx *sql.Tx, id uint, qty int) error
	// Insert menulis header transaksi (mengisi ID hasil insert).
	Insert(ctx context.Context, tx *sql.Tx, t *model.Transaction) error
	// InsertItems menulis seluruh baris item milik satu transaksi.
	InsertItems(ctx context.Context, tx *sql.Tx, items []model.TransactionItem) error

	List(ctx context.Context, f TransactionFilter) ([]model.Transaction, error)
	Count(ctx context.Context, f TransactionFilter) (int64, error)
	FindByID(ctx context.Context, id uint) (*model.Transaction, error)
}

type mysqlTransactionRepository struct {
	db *sql.DB
}

// NewTransactionRepository membuat TransactionRepository siap pakai.
func NewTransactionRepository(db *sql.DB) TransactionRepository {
	return &mysqlTransactionRepository{db: db}
}

func (r *mysqlTransactionRepository) Begin(ctx context.Context) (*sql.Tx, error) {
	tx, err := r.db.BeginTx(ctx, nil) // default: REPEATABLE READ + autocommit off
	if err != nil {
		return nil, fmt.Errorf("memulai transaksi: %w", err)
	}
	return tx, nil
}

// LockProduct mengunci baris produk dengan SELECT ... FOR UPDATE.
// Tanpa penguncian ini dua kasir bisa membaca stok yang sama lalu
// sama-sama menjualnya (race condition) — stok jadi minus.
// Penguncian dilepas otomatis saat COMMIT atau ROLLBACK.
func (r *mysqlTransactionRepository) LockProduct(ctx context.Context, tx *sql.Tx, id uint) (*model.Product, error) {
	row := tx.QueryRowContext(ctx,
		`SELECT id, category_id, barcode, name, price, stock, image_url, created_at
		 FROM products WHERE id = ? FOR UPDATE`, id)

	var p model.Product
	err := row.Scan(&p.ID, &p.CategoryID, &p.Barcode, &p.Name, &p.Price, &p.Stock, &p.ImageURL, &p.CreatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("lock produk: %w", err)
	}
	return &p, nil
}

func (r *mysqlTransactionRepository) DecrementStock(ctx context.Context, tx *sql.Tx, id uint, qty int) error {
	// Pengecekan stok sudah dilakukan service SETELAH baris terkunci,
	// jadi cukup kurangi langsung — baris tidak bisa berubah di antaranya.
	if _, err := tx.ExecContext(ctx,
		`UPDATE products SET stock = stock - ? WHERE id = ?`, qty, id); err != nil {
		return fmt.Errorf("mengurangi stok: %w", err)
	}
	return nil
}

func (r *mysqlTransactionRepository) Insert(ctx context.Context, tx *sql.Tx, t *model.Transaction) error {
	res, err := tx.ExecContext(ctx,
		`INSERT INTO transactions (invoice_number, user_id, total_amount, payment_method, cash_received, change_amount)
		 VALUES (?, ?, ?, ?, ?, ?)`,
		t.InvoiceNumber, t.UserID, t.TotalAmount, t.PaymentMethod, t.CashReceived, t.ChangeAmount,
	)
	if err != nil {
		// Satu-satunya UNIQUE di tabel ini adalah invoice_number,
		// jadi duplikat = bentrok nomor invoice (lihat service).
		if isDuplicate(err) {
			return ErrDuplicate
		}
		return fmt.Errorf("insert transaksi: %w", err)
	}
	id, err := res.LastInsertId()
	if err != nil {
		return fmt.Errorf("membaca id hasil insert: %w", err)
	}
	t.ID = uint(id)
	return nil
}

func (r *mysqlTransactionRepository) InsertItems(ctx context.Context, tx *sql.Tx, items []model.TransactionItem) error {
	// Disimpan per baris (bukan multi-VALUES) supaya urutan item pada
	// struk sama dengan urutan yang dipindai kasir; database driver
	// sudah men-cache prepared statement sehingga tetap efisien.
	const q = `INSERT INTO transaction_items (transaction_id, product_id, quantity, unit_price, subtotal)
		VALUES (?, ?, ?, ?, ?)`
	for _, it := range items {
		if _, err := tx.ExecContext(ctx, q,
			it.TransactionID, it.ProductID, it.Quantity, it.UnitPrice, it.Subtotal); err != nil {
			return fmt.Errorf("insert item transaksi: %w", err)
		}
	}
	return nil
}

/* ---------- Daftar & detail (di luar transaksi checkout) ---------- */

// transactionSelect memakai JOIN users agar nama kasir ikut terbawa.
const transactionSelect = `SELECT t.id, t.invoice_number, t.user_id, u.name,
	t.total_amount, t.payment_method, t.cash_received, t.change_amount, t.created_at
	FROM transactions t JOIN users u ON u.id = t.user_id`

func buildTransactionWhere(f TransactionFilter) (string, []any) {
	var conds []string
	var args []any

	if f.UserID != 0 {
		conds = append(conds, `t.user_id = ?`)
		args = append(args, f.UserID)
	}
	if !f.Start.IsZero() {
		// created_at >= start AND created_at < end (end eksklusif).
		conds = append(conds, `t.created_at >= ?`, `t.created_at < ?`)
		args = append(args, f.Start, f.End)
	}
	if len(conds) == 0 {
		return "", nil
	}
	return " WHERE " + strings.Join(conds, " AND "), args
}

func (r *mysqlTransactionRepository) List(ctx context.Context, f TransactionFilter) ([]model.Transaction, error) {
	where, args := buildTransactionWhere(f)
	// id DESC: transaksi terbaru tampil paling atas di riwayat.
	query := transactionSelect + where + ` ORDER BY t.id DESC LIMIT ? OFFSET ?`
	args = append(args, f.Limit, f.Offset)

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query transaksi: %w", err)
	}
	defer rows.Close()

	list := []model.Transaction{}
	for rows.Next() {
		t, err := scanTransaction(rows)
		if err != nil {
			return nil, err
		}
		list = append(list, t)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi transaksi: %w", err)
	}
	return list, nil
}

func (r *mysqlTransactionRepository) Count(ctx context.Context, f TransactionFilter) (int64, error) {
	where, args := buildTransactionWhere(f)
	var total int64
	q := `SELECT COUNT(*) FROM transactions t JOIN users u ON u.id = t.user_id` + where
	if err := r.db.QueryRowContext(ctx, q, args...).Scan(&total); err != nil {
		return 0, fmt.Errorf("count transaksi: %w", err)
	}
	return total, nil
}

// FindByID mengambil satu transaksi lengkap + seluruh item-nya
// (dipakai untuk cetak ulang struk).
func (r *mysqlTransactionRepository) FindByID(ctx context.Context, id uint) (*model.Transaction, error) {
	row := r.db.QueryRowContext(ctx, transactionSelect+` WHERE t.id = ?`, id)
	t, err := scanTransactionRow(row)
	if err != nil {
		return nil, err
	}

	itemRows, err := r.db.QueryContext(ctx,
		`SELECT ti.id, ti.transaction_id, ti.product_id, p.name, ti.quantity, ti.unit_price, ti.subtotal
		 FROM transaction_items ti JOIN products p ON p.id = ti.product_id
		 WHERE ti.transaction_id = ? ORDER BY ti.id`, id)
	if err != nil {
		return nil, fmt.Errorf("query item transaksi: %w", err)
	}
	defer itemRows.Close()

	items := []model.TransactionItem{}
	for itemRows.Next() {
		var it model.TransactionItem
		if err := itemRows.Scan(&it.ID, &it.TransactionID, &it.ProductID, &it.ProductName,
			&it.Quantity, &it.UnitPrice, &it.Subtotal); err != nil {
			return nil, fmt.Errorf("scan item transaksi: %w", err)
		}
		items = append(items, it)
	}
	if err := itemRows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi item transaksi: %w", err)
	}
	t.Items = items
	return t, nil
}

/* ---------- helper scan ---------- */

func scanTransaction(rows *sql.Rows) (model.Transaction, error) {
	var t model.Transaction
	err := rows.Scan(&t.ID, &t.InvoiceNumber, &t.UserID, &t.CashierName,
		&t.TotalAmount, &t.PaymentMethod, &t.CashReceived, &t.ChangeAmount, &t.CreatedAt)
	if err != nil {
		return t, fmt.Errorf("scan transaksi: %w", err)
	}
	return t, nil
}

func scanTransactionRow(row *sql.Row) (*model.Transaction, error) {
	var t model.Transaction
	err := row.Scan(&t.ID, &t.InvoiceNumber, &t.UserID, &t.CashierName,
		&t.TotalAmount, &t.PaymentMethod, &t.CashReceived, &t.ChangeAmount, &t.CreatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("scan transaksi: %w", err)
	}
	return &t, nil
}
