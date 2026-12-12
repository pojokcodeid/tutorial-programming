/*
============================================================

	Package handler (auth) — lapisan HTTP untuk autentikasi.
	Tugas handler hanya: binding request, memanggil service, lalu
	mengirim response. Tidak ada logika bisnis di sini.
	============================================================
*/
package handler

import (
	"github.com/gin-gonic/gin"

	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/middleware"
	"example.com/simplepos/internal/response"
	"example.com/simplepos/internal/service"
)

// AuthHandler menangani endpoint autentikasi.
type AuthHandler struct {
	auth service.AuthService
}

// NewAuthHandler membuat AuthHandler dengan dependensi AuthService.
func NewAuthHandler(auth service.AuthService) *AuthHandler {
	return &AuthHandler{auth: auth}
}

// Login menangani POST /api/v1/auth/login (publik).
func (h *AuthHandler) Login(c *gin.Context) {
	var in dto.LoginRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	token, user, err := h.auth.Login(c.Request.Context(), in.Username, in.Password)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "login berhasil", gin.H{
		"token": token,
		"user": gin.H{
			"id":       user.ID,
			"name":     user.Name,
			"username": user.Username,
			"role":     user.Role,
		},
	})
}

// Me menangani GET /api/v1/auth/me. Id user berasal dari klaim JWT
// yang sudah diverifikasi middleware Auth — tidak ada input klien
// yang dipercaya di titik ini.
func (h *AuthHandler) Me(c *gin.Context) {
	claims := middleware.Claims(c)
	if claims == nil {
		response.Error(c, 401, "belum login")
		return
	}

	user, err := h.auth.Profile(c.Request.Context(), claims.UserID())
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "ok", user)
}
