/*
============================================================

	Package handler (report) — lapisan HTTP untuk laporan.
	Semua endpoint di sini HANYA admin (dijaga RequireRole di route).

	Handler berurusan dengan hal yang memang milik HTTP: parsing
	query, validasi tanggal, memilih format ekspor, dan menyetel
	header unduhan — angka agregasinya diserahkan ke service.
	============================================================
*/
package handler

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/pkg"
	"example.com/simplepos/internal/response"
	"example.com/simplepos/internal/service"
)

// ReportHandler menangani endpoint laporan.
type ReportHandler struct {
	reports service.ReportService
}

// NewReportHandler membuat ReportHandler dengan dependensinya.
func NewReportHandler(reports service.ReportService) *ReportHandler {
	return &ReportHandler{reports: reports}
}

// Summary menangani GET /api/v1/reports/summary.
func (h *ReportHandler) Summary(c *gin.Context) {
	summary, err := h.reports.Summary(c.Request.Context())
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "ringkasan hari ini", summary)
}

// Charts menangani GET /api/v1/reports/charts?start_date=&end_date=
func (h *ReportHandler) Charts(c *gin.Context) {
	var q dto.DateRangeQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.ValidationError(c, err)
		return
	}

	dateRange, err := dto.ParseDateRange(q.StartDate, q.EndDate)
	if err != nil {
		response.RespondError(c, err)
		return
	}

	charts, err := h.reports.Charts(c.Request.Context(), dateRange)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "data grafik", charts)
}

// Export menangani GET /api/v1/reports/export?format=csv|xlsx
// dan mengirim berkas unduhan (tanpa envelope — isinya memang file).
func (h *ReportHandler) Export(c *gin.Context) {
	var q dto.ExportQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.ValidationError(c, err)
		return
	}

	dateRange, err := dto.ParseDateRange(q.StartDate, q.EndDate)
	if err != nil {
		response.RespondError(c, err)
		return
	}

	format := strings.ToLower(strings.TrimSpace(q.Format))
	if format == "" {
		format = "csv" // default supaya link unduh tanpa parameter tetap berfungsi
	}
	if format != "csv" && format != "xlsx" {
		response.Error(c, http.StatusUnprocessableEntity,
			"permintaan tidak valid: format harus csv atau xlsx")
		return
	}

	rows, err := h.reports.ExportRows(c.Request.Context(), dateRange, q.PaymentMethod)
	if err != nil {
		response.RespondError(c, err)
		return
	}

	var (
		data        []byte
		contentType string
	)
	if format == "xlsx" {
		data, err = pkg.GenerateXLSX(rows)
		contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
	} else {
		data, err = pkg.GenerateCSV(rows)
		contentType = "text/csv; charset=utf-8"
	}
	if err != nil {
		response.RespondError(c, fmt.Errorf("membuat berkas laporan: %w", err))
		return
	}

	// Nama file memuat rentang tanggal agar pengguna tahu isi unduhan
	// tanpa perlu membukanya — memakai tanggal inklusif (hari terakhir).
	filename := fmt.Sprintf("laporan-%s-%s.%s",
		dateRange.Start.Format("2006-01-02"),
		dateRange.EndInclusive().Format("2006-01-02"),
		format,
	)

	c.Header("Content-Disposition", fmt.Sprintf(`attachment; filename="%s"`, filename))
	// Content-Type juga di-set manual agar charset CSV ikut terkirim
	// (c.Data hanya menaruh nilai yang kita berikan).
	c.Data(http.StatusOK, contentType, data)
}
