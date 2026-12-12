/*
============================================================

	Package handler (transaction) — lapisan HTTP untuk transaksi
	kasir: checkout, riwayat, dan detail untuk cetak struk.

	Pembatasan data per pengguna (kasir hanya melihat transaksinya
	sendiri) juga diterapkan DI SINI karena handler adalah lapisan
	yang tahu peran pengguna dari klaim JWT.
	============================================================
*/
package handler

import (
	"github.com/gin-gonic/gin"

	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/middleware"
	"example.com/simplepos/internal/model"
	"example.com/simplepos/internal/response"
	"example.com/simplepos/internal/service"
)

// TransactionHandler menangani endpoint transaksi.
type TransactionHandler struct {
	transactions service.TransactionService
}

// NewTransactionHandler membuat TransactionHandler dengan dependensinya.
func NewTransactionHandler(transactions service.TransactionService) *TransactionHandler {
	return &TransactionHandler{transactions: transactions}
}

// Create menangani POST /api/v1/transactions (kasir ATAU admin —
// layar POS dipakai keduanya). Respons 201 membawa transaksi
// lengkap beserta items untuk langsung dicetak ke struk.
func (h *TransactionHandler) Create(c *gin.Context) {
	claims := middleware.Claims(c)
	if claims == nil {
		response.Error(c, 401, "belum login")
		return
	}

	var in dto.CheckoutRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	tx, err := h.transactions.Checkout(c.Request.Context(), claims.UserID(), in)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.Created(c, "transaksi tersimpan", gin.H{"transaction": tx})
}

// List menangani GET /api/v1/transactions?start_date=&end_date=&page=&limit=
// Kasir hanya melihat transaksinya sendiri; admin melihat semua.
func (h *TransactionHandler) List(c *gin.Context) {
	var q dto.TransactionListQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.ValidationError(c, err)
		return
	}

	// Rentang tanggal divalidasi di sini: nilai rusak → 422 dan
	// TIDAK pernah diteruskan ke query repository.
	dateRange, err := dto.ParseDateRange(q.StartDate, q.EndDate)
	if err != nil {
		response.RespondError(c, err)
		return
	}

	claims := middleware.Claims(c)
	filter := service.TransactionListFilter{
		Start: dateRange.Start,
		End:   dateRange.End,
		Page:  q.Page,
		Limit: q.Limit,
	}
	if claims != nil && claims.Role == model.RoleCashier {
		filter.UserID = claims.UserID() // 0 (admin) = tanpa penyaringan
	}

	page, err := h.transactions.List(c.Request.Context(), filter)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "daftar transaksi", page)
}

// Get menangani GET /api/v1/transactions/:id — detail lengkap
// + items, dipakai pula untuk cetak ulang struk.
func (h *TransactionHandler) Get(c *gin.Context) {
	id, err := dto.ParseID(c.Param("id"))
	if err != nil {
		response.RespondError(c, err)
		return
	}

	tx, err := h.transactions.Get(c.Request.Context(), id)
	if err != nil {
		response.RespondError(c, err)
		return
	}

	// Kasir hanya boleh membuka transaksinya sendiri. Yang bukan
	// miliknya dijawab 404 (bukan 403) supaya id orang lain tidak
	// bisa dipakai menebak-nebak keberadaan data.
	claims := middleware.Claims(c)
	if claims != nil && claims.Role == model.RoleCashier && tx.UserID != claims.UserID() {
		response.Error(c, 404, "transaksi tidak ditemukan")
		return
	}

	response.OK(c, "ok", gin.H{"transaction": tx})
}
