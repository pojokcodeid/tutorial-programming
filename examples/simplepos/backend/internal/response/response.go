/*
============================================================

	Package response — envelope JSON standar seluruh API:

		{ "success": true|false, "data": ..., "message": "..." }

	Client cukup membaca satu bentuk response untuk semua endpoint,
	sehingga perubahan internal aplikasi tidak memecahkan kontrak API.
	Pemetaan error galat berdomain ke status HTTP dilakukan di sini
	satu kali dengan bantuan apperr.Status.
	============================================================
*/
package response

import (
	"errors"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"

	"example.com/simplepos/internal/apperr"
)

// Body adalah bentuk standar seluruh response API.
type Body struct {
	Success bool   `json:"success"`
	Data    any    `json:"data"`
	Message string `json:"message"`
}

// OK mengirim 200 dengan data.
func OK(c *gin.Context, message string, data any) {
	c.JSON(http.StatusOK, Body{Success: true, Data: data, Message: message})
}

// Created mengirim 201 dengan data (resource baru berhasil dibuat).
func Created(c *gin.Context, message string, data any) {
	c.JSON(http.StatusCreated, Body{Success: true, Data: data, Message: message})
}

// NoContent mengirim 204 tanpa body — dipakai oleh DELETE yang sukses.
func NoContent(c *gin.Context) {
	c.Status(http.StatusNoContent)
}

// Error mengirim response error terstruktur dengan status tertentu.
func Error(c *gin.Context, status int, message string) {
	c.JSON(status, Body{Success: false, Data: nil, Message: message})
}

// RespondError adalah PENANGANAN GALAT TERPUSAT: handler cukup
// meneruskan error dari service, dan fungsi ini memilih status +
// pesan yang tepat. Galat tak dikenal dicatat ke log server lalu
// dijawab pesan generik — detail teknis tidak pernah sampai ke klien.
func RespondError(c *gin.Context, err error) {
	status := apperr.Status(err)
	if status >= http.StatusInternalServerError {
		log.Printf("[error] %s %s: %v", c.Request.Method, c.Request.URL.Path, err)
	}
	Error(c, status, apperr.Message(err))
}

// ValidationError menangani galat binding/validasi dari request.
// 422 (bukan 400) dipilih karena permintaannya sudah benar secara
// sintaks — hanya nilainya yang melanggar aturan validasi.
func ValidationError(c *gin.Context, err error) {
	var ve validator.ValidationErrors
	if errors.As(err, &ve) {
		// Terjemahkan tag validator teknis menjadi pesan Indonesia
		// agar klien tidak perlu membaca "Field validation for X...".
		Error(c, http.StatusUnprocessableEntity, "permintaan tidak valid: "+translateTag(ve))
		return
	}
	Error(c, http.StatusUnprocessableEntity, "permintaan tidak valid: "+err.Error())
}

// translateTag merangkum galat per-field menjadi satu pesan ringkas.
func translateTag(ve validator.ValidationErrors) string {
	msg := ""
	for _, fe := range ve {
		if msg != "" {
			msg += "; "
		}
		msg += fe.Field() + ": " + tagText(fe.Tag(), fe.Param())
	}
	return msg
}

func tagText(tag, param string) string {
	switch tag {
	case "required":
		return "wajib diisi"
	case "oneof":
		return "hanya boleh salah satu dari: " + param
	case "min":
		return "minimal " + param
	case "max":
		return "maksimal " + param
	case "gte":
		return "minimal " + param
	case "lte":
		return "maksimal " + param
	default:
		return "tidak valid"
	}
}
