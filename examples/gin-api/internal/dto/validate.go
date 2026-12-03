/*
============================================================

	Package dto (validator) — pendaftaran validasi kustom pada
	validator yang dipakai Gin. Dipanggil dari init() sehingga
	selalu terdaftar sebelum DTO mana pun di-bind — termasuk saat
	testing yang tidak melewati router.
	============================================================
*/
package dto

import (
	"strings"

	"github.com/gin-gonic/gin/binding"
	"github.com/go-playground/validator/v10"
)

// RegisterValidators mendaftarkan validasi kustom. Aman dipanggil
// berulang (pendaftaran kedua diabaikan).
func RegisterValidators() {
	v, ok := binding.Validator.Engine().(*validator.Validate)
	if !ok {
		return
	}
	// safe_text: menolak karakter `<` dan `>` sebagai pengaman dasar
	// terhadap penyisipan HTML pada teks bebas.
	_ = v.RegisterValidation("safe_text", func(fl validator.FieldLevel) bool {
		return !strings.ContainsAny(fl.Field().String(), "<>")
	})
}

func init() {
	RegisterValidators()
}
