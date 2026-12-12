/*
============================================================

	Package pkg (export) — generator file laporan penjualan.

	Kedua fungsi menerima baris yang SAMA dan hanya berbeda wadah,
	sehingga format kolom dijamin identik antara CSV dan XLSX.
	Keduanya menghasilkan []byte di memori (bukan nulis file):
	handler cukup mengirimnya lewat c.Data() dan menambahkan
	header Content-Disposition untuk memicu dialog unduh.
	============================================================
*/
package pkg

import (
	"bufio"
	"bytes"
	"encoding/csv"
	"strconv"
	"time"

	"github.com/xuri/excelize/v2"
)

// ExportRow adalah satu baris laporan — kolomnya mengikuti kontrak
// API persis: invoice_number, created_at, cashier, payment_method,
// total_items, total_amount, items_detail.
type ExportRow struct {
	InvoiceNumber string
	CreatedAt     time.Time
	Cashier       string
	PaymentMethod string
	TotalItems    int
	TotalAmount   float64
	ItemsDetail   string
}

// ExportHeader adalah judul kolom kedua format ekspor.
var ExportHeader = []string{
	"invoice_number", "created_at", "cashier", "payment_method",
	"total_items", "total_amount", "items_detail",
}

const timeLayout = "2006-01-02 15:04:05"

// values merapikan satu baris menjadi potongan string (format seragam).
func (r ExportRow) values() []string {
	return []string{
		r.InvoiceNumber,
		r.CreatedAt.Format(timeLayout),
		r.Cashier,
		r.PaymentMethod,
		strconv.Itoa(r.TotalItems),
		strconv.FormatFloat(r.TotalAmount, 'f', 2, 64),
		r.ItemsDetail,
	}
}

// GenerateCSV menulis CSV dengan encoding/csv (bawaan Go).
// BOM UTF-8 (\xEF\xBB\xBF) disisipkan di depan supaya Excel
// membaca berkas sebagai UTF-8 — tanpa BOM, teks berhuruf non-ASCII
// sering berantakan karena Excel menganggapnya ANSI.
func GenerateCSV(rows []ExportRow) ([]byte, error) {
	var buf bytes.Buffer
	buf.Write([]byte("\xEF\xBB\xBF"))

	// csv.Writer sudah punya buffer internal; bufio dipakai agar
	// flush ke bytes.Buffer terjadi sekali di akhir (lebih efisien).
	w := bufio.NewWriter(&buf)
	cw := csv.NewWriter(w)

	if err := cw.Write(ExportHeader); err != nil {
		return nil, err
	}
	for _, r := range rows {
		if err := cw.Write(r.values()); err != nil {
			return nil, err
		}
	}
	cw.Flush()
	if err := cw.Error(); err != nil {
		return nil, err
	}
	if err := w.Flush(); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

// GenerateXLSX menulis .xlsx memakai excelize.
// Seluruh isi dibangun di memori lalu dituang lewat WriteToBuffer,
// jadi tidak ada file sementara yang harus dibersihkan.
func GenerateXLSX(rows []ExportRow) ([]byte, error) {
	f := excelize.NewFile()
	defer f.Close()

	// Sheet1 adalah nama bawaan file baru; diganti "Laporan" agar
	// isinya langsung jelas saat dibuka pengguna.
	const sheet = "Laporan"
	f.SetSheetName(f.GetSheetName(0), sheet)

	// Header diberi tebal agar terlihat jelas saat dibuka.
	style, err := f.NewStyle(&excelize.Style{Font: &excelize.Font{Bold: true}})
	if err != nil {
		return nil, err
	}

	for col, h := range ExportHeader {
		cell, _ := excelize.CoordinatesToCellName(col+1, 1)
		if err := f.SetCellValue(sheet, cell, h); err != nil {
			return nil, err
		}
	}
	if err := f.SetCellStyle(sheet, "A1", "G1", style); err != nil {
		return nil, err
	}

	for i, r := range rows {
		values := []any{
			r.InvoiceNumber,
			r.CreatedAt.Format(timeLayout), // string, bukan serial tanggal Excel
			r.Cashier,
			r.PaymentMethod,
			r.TotalItems,
			r.TotalAmount,
			r.ItemsDetail,
		}
		for col, v := range values {
			cell, _ := excelize.CoordinatesToCellName(col+1, i+2)
			if err := f.SetCellValue(sheet, cell, v); err != nil {
				return nil, err
			}
		}
	}

	// Lebar kolom wajar agar tidak perlu digeser manual pengguna.
	if err := f.SetColWidth(sheet, "A", "G", 22); err != nil {
		return nil, err
	}

	buf, err := f.WriteToBuffer()
	if err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}
