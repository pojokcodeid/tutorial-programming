/*
============================================================

	Package middleware — Auth: memverifikasi JWT dari header
	Authorization, lalu menyimpan klaim ke context. Tersedia juga
	RequireRole untuk role-based access control (RBAC).

	Middleware memakai pkg.ParseToken langsung (bukan service)
	agar lapisan HTTP tidak bergantung pada service — rantai
	dependensinya tetap: handler → service → repository.
	============================================================
*/
package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"

	"example.com/simplepos/internal/pkg"
	"example.com/simplepos/internal/response"
)

// keyClaims adalah kunci context Gin untuk menyimpan klaim JWT.
const keyClaims = "claims"

// Auth memverifikasi Bearer token. Bila valid, klaim disimpan ke
// context sehingga handler cukup memanggil Claims(c) — tidak perlu
// membaca header atau mem-parse token lagi.
func Auth(secret []byte) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if !strings.HasPrefix(header, "Bearer ") {
			response.Error(c, http.StatusUnauthorized, "token tidak diberikan")
			c.Abort()
			return
		}
		raw := strings.TrimSpace(strings.TrimPrefix(header, "Bearer "))

		claims, err := pkg.ParseToken(secret, raw)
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
// Harus dipasang SETELAH Auth agar klaim sudah tersedia — itulah
// kenapa route admin dibuat sebagai grup turunan dari grup logged.
func RequireRole(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		claims := Claims(c)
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

// Claims mengambil klaim yang sudah divalidasi Auth.
func Claims(c *gin.Context) *pkg.Claims {
	claims, _ := c.Get(keyClaims)
	cl, _ := claims.(*pkg.Claims)
	return cl
}
