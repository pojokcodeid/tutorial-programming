/*
============================================================

	Package response (lanjutan) — pemetaan error aplikasi ke HTTP
	status code. Ini "centralized error handling": handler cukup
	meneruskan error ke RespondError, dan seluruh API otomatis
	memakai status code + pesan yang konsisten.
	============================================================
*/
package response

import (
	"errors"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/apperr"
)

// RespondError memetakan error sentinel ke status HTTP yang tepat.
// Error yang TIDAK dikenal (gangguan database, bug) dicatat ke log
// server dan dijawab dengan pesan generik — detail internal tidak
// pernah bocor ke client.
func RespondError(c *gin.Context, err error) {
	switch {
	case errors.Is(err, apperr.ErrValidation):
		Error(c, http.StatusBadRequest, err.Error())
	case errors.Is(err, apperr.ErrUnauthorized):
		Error(c, http.StatusUnauthorized, err.Error())
	case errors.Is(err, apperr.ErrForbidden):
		Error(c, http.StatusForbidden, err.Error())
	case errors.Is(err, apperr.ErrNotFound):
		Error(c, http.StatusNotFound, err.Error())
	case errors.Is(err, apperr.ErrConflict):
		Error(c, http.StatusConflict, err.Error())
	case errors.Is(err, apperr.ErrTooLarge):
		Error(c, http.StatusRequestEntityTooLarge, err.Error())
	case errors.Is(err, apperr.ErrUnsupported):
		Error(c, http.StatusUnsupportedMediaType, err.Error())
	default:
		// Detail teknis hanya untuk log server, bukan untuk client.
		log.Printf("[error] %s %s: %v", c.Request.Method, c.Request.URL.Path, err)
		Error(c, http.StatusInternalServerError, "terjadi kesalahan pada server")
	}
}
