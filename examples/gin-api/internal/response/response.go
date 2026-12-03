/*
============================================================

	Package response — membungkus seluruh response API dalam satu
	pola yang konsisten:

		{
		  "success": true|false,
		  "message": "keterangan",
		  "data":    ... | null,
		  "meta":    {...} | null,   // hanya untuk daftar (pagination)
		  "errors":  {...} | null    // hanya untuk error validasi
		}

	Dengan begini client tidak perlu menebak-nebak bentuk response
	tiap endpoint, dan kita bisa mengubah internal aplikasi tanpa
	membreaking kontrak API.
	============================================================
*/
package response

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

// Body adalah bentuk standar seluruh response API.
type Body struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    any    `json:"data"`
	Meta    any    `json:"meta,omitempty"`
	Errors  any    `json:"errors,omitempty"`
}

// Meta membungkus informasi pagination untuk daftar data.
type Meta struct {
	Page  int   `json:"page"`
	Limit int   `json:"limit"`
	Total int64 `json:"total"`
}

// OK mengirim 200 dengan data.
func OK(c *gin.Context, message string, data any) {
	c.JSON(http.StatusOK, Body{Success: true, Message: message, Data: data})
}

// Created mengirim 201 dengan data.
func Created(c *gin.Context, message string, data any) {
	c.JSON(http.StatusCreated, Body{Success: true, Message: message, Data: data})
}

// NoContent mengirim 204 tanpa body (untuk DELETE sukses).
func NoContent(c *gin.Context) {
	c.Status(http.StatusNoContent)
}

// Page mengirim 200 untuk daftar data + metadata pagination.
func Page(c *gin.Context, message string, data any, m Meta) {
	c.JSON(http.StatusOK, Body{Success: true, Message: message, Data: data, Meta: m})
}

// Error mengirim response error terstruktur dengan status code tertentu.
func Error(c *gin.Context, status int, message string) {
	c.JSON(status, Body{Success: false, Message: message, Data: nil})
}

// ValidationError mengirim 400 dengan rincian field yang gagal divalidasi.
// Pesan yang ditampilkan ke client bersifat umum — detail internal tidak
// ikut dikirim (lihat pelajaran Error Handling).
func ValidationError(c *gin.Context, err error) {
	fields := map[string]string{}

	// Terjemahkan error validator bawaan Gin menjadi pesan per field.
	if ve, ok := err.(validator.ValidationErrors); ok {
		for _, fe := range ve {
			fields[fe.Field()] = translateTag(fe)
		}
	} else if err != nil {
		fields["_"] = err.Error()
	}

	c.JSON(http.StatusBadRequest, Body{
		Success: false,
		Message: "permintaan tidak valid",
		Data:    nil,
		Errors:  fields,
	})
}

// translateTag mengubah tag validasi teknis menjadi pesan yang mudah dipahami client.
func translateTag(fe validator.FieldError) string {
	switch fe.Tag() {
	case "required":
		return "wajib diisi"
	case "email":
		return "harus berformat email yang valid"
	case "min":
		return "minimal " + fe.Param() + " karakter"
	case "max":
		return "maksimal " + fe.Param() + " karakter"
	case "gt":
		return "harus lebih besar dari " + fe.Param()
	case "gte":
		return "minimal " + fe.Param()
	case "lte":
		return "maksimal " + fe.Param()
	case "oneof":
		return "hanya boleh salah satu dari: " + fe.Param()
	default:
		return "tidak valid"
	}
}
