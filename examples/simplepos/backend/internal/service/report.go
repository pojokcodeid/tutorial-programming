/*
============================================================

	Package service (report) — logika bisnis laporan & ekspor.
	Rentang tanggal SUDAH disanitasi handler (dto.ParseDateRange),
	jadi di sini hanya tinggal validasi metode pembayaran, pemetaan
	ke bentuk response, dan pembulatan angka rupiah.
	============================================================
*/
package service

import (
	"context"
	"fmt"
	"strings"
	"time"

	"example.com/simplepos/internal/apperr"
	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/model"
	"example.com/simplepos/internal/pkg"
	"example.com/simplepos/internal/repository"
)

// ReportService adalah kontrak layanan laporan.
type ReportService interface {
	// Summary menghitung metrik hari ini (tanpa parameter waktu).
	Summary(ctx context.Context) (*model.ReportSummary, error)
	// Charts mengambil data agregasi untuk grafik dashboard.
	Charts(ctx context.Context, r dto.DateRange) (*model.Charts, error)
	// ExportRows menyiapkan baris laporan untuk dijadikan CSV/XLSX.
	ExportRows(ctx context.Context, r dto.DateRange, paymentMethod string) ([]pkg.ExportRow, error)
}

type reportService struct {
	reports repository.ReportRepository
}

// NewReportService membuat ReportService dengan repository laporan.
func NewReportService(reports repository.ReportRepository) ReportService {
	return &reportService{reports: reports}
}

func (s *reportService) Summary(ctx context.Context) (*model.ReportSummary, error) {
	// "Hari ini" dihitung di aplikasi (bukan CURDATE() di SQL) supaya
	// konsisten dengan rentang waktu endpoint lain — satu sumber waktu.
	now := time.Now()
	start := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())

	summary, err := s.reports.Summary(ctx, start, start.AddDate(0, 0, 1))
	if err != nil {
		return nil, err
	}
	summary.AvgCart = round2(summary.AvgCart)
	return summary, nil
}

func (s *reportService) Charts(ctx context.Context, r dto.DateRange) (*model.Charts, error) {
	revenue, err := s.reports.RevenueByDay(ctx, r.Start, r.End)
	if err != nil {
		return nil, err
	}
	top, err := s.reports.TopProducts(ctx, r.Start, r.End, 10)
	if err != nil {
		return nil, err
	}
	return &model.Charts{Revenue: revenue, TopProducts: top}, nil
}

func (s *reportService) ExportRows(ctx context.Context, r dto.DateRange, paymentMethod string) ([]pkg.ExportRow, error) {
	paymentMethod = strings.ToLower(strings.TrimSpace(paymentMethod))
	// "" berarti tanpa filter (semua metode); selain itu wajib valid
	// agar nilai asing tidak diteruskan sebagai parameter query.
	if paymentMethod != "" && paymentMethod != model.PaymentCash && paymentMethod != model.PaymentQRIS {
		return nil, fmt.Errorf("%w: payment_method harus cash atau qris", apperr.ErrValidation)
	}

	sales, err := s.reports.SalesForExport(ctx, r.Start, r.End, paymentMethod)
	if err != nil {
		return nil, err
	}

	rows := make([]pkg.ExportRow, 0, len(sales))
	for _, sale := range sales {
		details := make([]string, 0, len(sale.Items))
		totalItems := 0
		for _, item := range sale.Items {
			details = append(details, fmt.Sprintf("%s x%d", item.Name, item.Quantity))
			totalItems += item.Quantity
		}
		rows = append(rows, pkg.ExportRow{
			InvoiceNumber: sale.InvoiceNumber,
			CreatedAt:     sale.CreatedAt,
			Cashier:       sale.Cashier,
			PaymentMethod: sale.PaymentMethod,
			TotalItems:    totalItems,
			TotalAmount:   round2(sale.TotalAmount),
			ItemsDetail:   strings.Join(details, "; "),
		})
	}
	return rows, nil
}
