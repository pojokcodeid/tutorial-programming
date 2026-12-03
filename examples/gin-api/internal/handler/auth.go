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

	"example.com/gin-api/internal/apperr"
	"example.com/gin-api/internal/dto"
	"example.com/gin-api/internal/middleware"
	"example.com/gin-api/internal/response"
	"example.com/gin-api/internal/service"
)

// AuthHandler menangani endpoint autentikasi.
type AuthHandler struct {
	auth service.AuthService
}

// NewAuthHandler membuat AuthHandler dengan dependensi AuthService.
func NewAuthHandler(auth service.AuthService) *AuthHandler {
	return &AuthHandler{auth: auth}
}

// Register menangani POST /api/v1/auth/register.
func (h *AuthHandler) Register(c *gin.Context) {
	var in dto.RegisterRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	user, err := h.auth.Register(c.Request.Context(), in.Username, in.Email, in.Password)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.Created(c, "registrasi berhasil", user)
}

// Login menangani POST /api/v1/auth/login.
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
	response.OK(c, "login berhasil", dto.AuthResponse{Token: token, User: user})
}

// Me menangani GET /api/v1/auth/me (memerlukan token valid).
// Klaim user sudah dimasukkan middleware Auth ke context.
func (h *AuthHandler) Me(c *gin.Context) {
	claims := middleware.ClaimsFromContext(c)
	if claims == nil {
		response.Error(c, 401, "belum login")
		return
	}
	response.OK(c, "ok", map[string]any{
		"user_id": claims.UserID,
		"role":    claims.Role,
	})
}

// Profile menangani GET /api/v1/profile (memerlukan login).
func (h *AuthHandler) Profile(c *gin.Context) {
	claims := middleware.ClaimsFromContext(c)
	if claims == nil {
		response.Error(c, 401, apperr.ErrUnauthorized.Error())
		return
	}
	response.OK(c, "ok", map[string]any{
		"user_id": claims.UserID,
		"role":    claims.Role,
		"note":    "endpoint ini hanya bisa diakses setelah login",
	})
}
