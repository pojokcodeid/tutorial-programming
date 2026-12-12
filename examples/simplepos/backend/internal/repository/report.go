/*
============================================================

	Package repository (report) — query agregasi laporan.

	Semua perhitungan (SUM, COUNT, GROUP BY) dilakukan DI DATABASE:
	mengirim seluruh transaksi ke Go lalu menjumlahkan di memori
	akan memakan memori dan waktu secara percuma saat data tumbuh.
	============================================================
*/
package repository

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	"example.com/simplepos/internal/model"
)

// ReportRepository adalah kontrak akses data laporan.
// Rentang waktu selalu berupa time.Time yang sudah disanitasi
// oleh handler — tidak ada string tanggal mentah yang masuk query.
type ReportRepository interface {
	// Summary menghitung metrik hari ini (rentang dihitung service).
	Summary(ctx context.Context, start, end time.Time) (*model.ReportSummary, error)
	// RevenueByDay menghasilkan tren pendapatan per hari
	// (GROUP BY DATE(created_at)).
	RevenueByDay(ctx context.Context, start, end time.Time) ([]model.RevenuePoint, error)
	// TopProducts menghasilkan 10 produk terlaris pada rentang waktu.
	TopProducts(ctx context.Context, start, end time.Time, limit int) ([]model.TopProduct, error)
	// SalesForExport mengambil baris laporan lengkap dengan itemnya.
	SalesForExport(ctx context.Context, start, end time.Time, paymentMethod string) ([]model.SaleRow, error)
}

type mysqlReportRepository struct {
	db *sql.DB
}

// NewReportRepository membuat ReportRepository siap pakai.
func NewReportRepository(db *sql.DB) ReportRepository {
	return &mysqlReportRepository{db: db}
}

// rangeCond adalah potongan WHERE baku untuk rentang [start, end).
// Satu tempat mendefinisikan batas waktu mencegah ada query yang
// tidak sengaja memakai inklusif/eksklusif berbeda. Alias kosong
// berarti tabelnya tidak di-alias (tanpa titik di depan).
func rangeCond(alias string) string {
	prefix := ""
	if alias != "" {
		prefix = alias + "."
	}
	return prefix + `created_at >= ? AND ` + prefix + `created_at < ?`
}

func (r *mysqlReportRepository) Summary(ctx context.Context, start, end time.Time) (*model.ReportSummary, error) {
	s := &model.ReportSummary{}

	err := r.db.QueryRowContext(ctx,
		`SELECT COALESCE(SUM(total_amount), 0), COUNT(*)
		 FROM transactions WHERE `+rangeCond(""),
		start, end,
	).Scan(&s.TodayRevenue, &s.TodayTransactions)
	if err != nil {
		return nil, fmt.Errorf("summary transaksi: %w", err)
	}

	// Total item terjual dihitung terpisah dari transaksi karena
	// berada di tabel transaction_items (bukan satu baris per struk).
	err = r.db.QueryRowContext(ctx,
		`SELECT COALESCE(SUM(ti.quantity), 0)
		 FROM transaction_items ti
		 JOIN transactions t ON t.id = ti.transaction_id
		 WHERE `+rangeCond("t"),
		start, end,
	).Scan(&s.TodayItems)
	if err != nil {
		return nil, fmt.Errorf("summary item: %w", err)
	}

	// Rata-rata isi keranjang dibagi di sini (pembulatan uang dilakukan
	// di service); dibagi nol dijaga agar hasilnya 0, bukan NaN/Infinity
	// yang akan merusak serialisasi JSON.
	if s.TodayTransactions > 0 {
		s.AvgCart = s.TodayRevenue / float64(s.TodayTransactions)
	}
	return s, nil
}

func (r *mysqlReportRepository) RevenueByDay(ctx context.Context, start, end time.Time) ([]model.RevenuePoint, error) {
	// DATE(created_at) mengelompokkan baris per hari kalender;
	// hasilnya dipesan agar grafik membaca sumbu waktu berurutan.
	rows, err := r.db.QueryContext(ctx,
		`SELECT DATE(created_at) AS hari, SUM(total_amount), COUNT(*)
		 FROM transactions WHERE `+rangeCond("")+`
		 GROUP BY DATE(created_at) ORDER BY hari`,
		start, end,
	)
	if err != nil {
		return nil, fmt.Errorf("query tren pendapatan: %w", err)
	}
	defer rows.Close()

	points := []model.RevenuePoint{}
	for rows.Next() {
		var (
			day     time.Time // DATE terbaca sebagai time.Time (parseTime=true)
			revenue float64
			count   int64
		)
		if err := rows.Scan(&day, &revenue, &count); err != nil {
			return nil, fmt.Errorf("scan tren pendapatan: %w", err)
		}
		points = append(points, model.RevenuePoint{
			Date:         day.Format("2006-01-02"),
			Revenue:      revenue,
			Transactions: count,
		})
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi tren pendapatan: %w", err)
	}
	return points, nil
}

func (r *mysqlReportRepository) TopProducts(ctx context.Context, start, end time.Time, limit int) ([]model.TopProduct, error) {
	// JOIN transaction_items → transactions → products lalu diurutkan
	// berdasarkan JUMLAH terjual. GROUP BY p.id (bukan p.name) aman
	// karena id adalah primary key — nama boleh sama, id tidak.
	rows, err := r.db.QueryContext(ctx,
		`SELECT p.name, SUM(ti.quantity) AS qty, SUM(ti.subtotal) AS revenue
		 FROM transaction_items ti
		 JOIN transactions t ON t.id = ti.transaction_id
		 JOIN products p ON p.id = ti.product_id
		 WHERE `+rangeCond("t")+`
		 GROUP BY p.id
		 ORDER BY SUM(ti.quantity) DESC
		 LIMIT ?`,
		start, end, limit,
	)
	if err != nil {
		return nil, fmt.Errorf("query produk terlaris: %w", err)
	}
	defer rows.Close()

	top := []model.TopProduct{}
	for rows.Next() {
		var tp model.TopProduct
		if err := rows.Scan(&tp.Name, &tp.Qty, &tp.Revenue); err != nil {
			return nil, fmt.Errorf("scan produk terlaris: %w", err)
		}
		top = append(top, tp)
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi produk terlaris: %w", err)
	}
	return top, nil
}

// SalesForExport mengambil seluruh transaksi pada rentang waktu,
// lengkap dengan itemnya, dalam SATU query. Pola N+1 (query item
// per transaksi) sengaja dihindari: 1000 transaksi berarti 1001
// query dan jauh lebih lambat.
func (r *mysqlReportRepository) SalesForExport(ctx context.Context, start, end time.Time, paymentMethod string) ([]model.SaleRow, error) {
	query := `SELECT t.invoice_number, t.created_at, u.name, t.payment_method, t.total_amount,
		p.name, ti.quantity, ti.subtotal
		FROM transactions t
		JOIN users u ON u.id = t.user_id
		JOIN transaction_items ti ON ti.transaction_id = t.id
		JOIN products p ON p.id = ti.product_id
		WHERE ` + rangeCond("t")
	args := []any{start, end}

	if paymentMethod != "" {
		query += ` AND t.payment_method = ?`
		args = append(args, paymentMethod)
	}
	// Urutkan per transaksi (t.id unik → baris satu transaksi selalu
	// berurutan dan berdempetan) lalu per item, supaya baris bisa
	// dikelompokkan saat dipindai tanpa map tambahan.
	query += ` ORDER BY t.id DESC, ti.id ASC`

	rows, err := r.db.QueryContext(ctx, query, args...)
	if err != nil {
		return nil, fmt.Errorf("query ekspor: %w", err)
	}
	defer rows.Close()

	var out []model.SaleRow
	for rows.Next() {
		var (
			invoice     string
			createdAt   time.Time
			cashier     string
			payment     string
			totalAmount float64
			itemName    string
			qty         int
			subtotal    float64
		)
		if err := rows.Scan(&invoice, &createdAt, &cashier, &payment, &totalAmount,
			&itemName, &qty, &subtotal); err != nil {
			return nil, fmt.Errorf("scan ekspor: %w", err)
		}

		// Baris pertama untuk invoice ini membuka SaleRow baru;
		// baris berikutnya (invoice sama) tinggal menambah item.
		if len(out) == 0 || out[len(out)-1].InvoiceNumber != invoice {
			out = append(out, model.SaleRow{
				InvoiceNumber: invoice,
				CreatedAt:     createdAt,
				Cashier:       cashier,
				PaymentMethod: payment,
				TotalAmount:   totalAmount,
			})
		}
		out[len(out)-1].Items = append(out[len(out)-1].Items, model.SaleItem{
			Name: itemName, Quantity: qty, Subtotal: subtotal,
		})
	}
	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterasi ekspor: %w", err)
	}
	return out, nil
}
