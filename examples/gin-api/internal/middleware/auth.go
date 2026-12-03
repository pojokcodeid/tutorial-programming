/*
============================================================

	Package middleware — Auth: memverifikasi JWT dari header
	Authorization, lalu menyimpan klaim user ke context. Tersedia
	juga RequireRole untuk role-based access control (RBAC).
	============================================================
*/
package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/response"
	"example.com/gin-api/internal/service"
)

// keyClaims adalah kunci context untuk menyimpan klaim JWT.
const keyClaims = "claims"

// Auth memverifikasi Bearer token JWT. Jika valid, klaim disimpan ke
// context agar handler tidak perlu membaca header lagi.
func Auth(v service.AuthService) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if !strings.HasPrefix(header, "Bearer ") {
			response.Error(c, http.StatusUnauthorized, "token tidak diberikan")
			c.Abort()
			return
		}
		raw := strings.TrimSpace(strings.TrimPrefix(header, "Bearer "))

		claims, err := v.ParseToken(c.Request.Context(), raw)
		if err != nil {
			response.Error(c, http.StatusUnauthorized, "token tidak valid atau kedaluwarsa")
			c.Abort()
			return
		}

		c.Set(keyClaims, claims)
		c.Next()
	}
}

// RequireRole hanya meneruskan request dengan peran tertentu (RBAC).
// Harus dipasang SETELAH Auth agar klaim sudah tersedia.
func RequireRole(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		claims := ClaimsFromContext(c)
		if claims == nil {
			response.Error(c, http.StatusUnauthorized, "belum login")
			c.Abort()
			return
		}
		for _, r := range roles {
			if claims.Role == r {
				c.Next()
				return
			}
		}
		response.Error(c, http.StatusForbidden, "akses ditolak: peran tidak mencukupi")
		c.Abort()
	}
}

// ClaimsFromContext mengambil klaim yang sudah divalidasi Auth.
func ClaimsFromContext(c *gin.Context) *service.Claims {
	claims, _ := c.Get(keyClaims)
	cl, _ := claims.(*service.Claims)
	return cl
}
