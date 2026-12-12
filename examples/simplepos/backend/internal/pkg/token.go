/*
============================================================

	Package pkg — utilitas lintas lapisan yang bukan logika bisnis.

	token.go membuat & memverifikasi JWT (HS256). Dipisah dari
	service agar middleware Auth tidak perlu bergantung pada
	service (dan tidak memutar import).
	============================================================
*/
package pkg

import (
	"fmt"
	"strconv"
	"time"

	"github.com/golang-jwt/jwt/v5"

	"example.com/simplepos/internal/apperr"
)

// Claims adalah isi JWT: sub = user id (registered claim bawaan
// library), plus username & role untuk RBAC tanpa query database.
type Claims struct {
	Username string `json:"username"`
	Role     string `json:"role"`
	jwt.RegisteredClaims
}

// UserID membaca kembali user id dari klaim sub. Dipakai handler
// setelah Auth memverifikasi token, jadi angkanya sudah dipercaya.
func (c *Claims) UserID() uint {
	id, err := strconv.ParseUint(c.Subject, 10, 32)
	if err != nil {
		return 0
	}
	return uint(id)
}

// SignToken menandatangani JWT untuk satu user.
// exp dihitung dari waktu SEKARANG + masa berlaku konfigurasi.
func SignToken(secret []byte, expiry time.Duration, userID uint, username, role string) (string, error) {
	now := time.Now()
	claims := &Claims{
		Username: username,
		Role:     role,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   fmt.Sprintf("%d", userID),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(expiry)),
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(secret)
}

// ParseToken memverifikasi tanda tangan DAN masa berlaku token,
// lalu mengembalikan klaim yang sudah dipercaya.
func ParseToken(secret []byte, raw string) (*Claims, error) {
	claims := &Claims{}
	token, err := jwt.ParseWithClaims(raw, claims, func(t *jwt.Token) (any, error) {
		// Pastikan algoritma benar-benar HMAC — menolak "none"/RSA
		// palsu yang bisa dipakai menembus verifikasi lemah.
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("metode tanda tangan tak dikenal: %v", t.Header["alg"])
		}
		return secret, nil
	}, jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}))
	if err != nil || !token.Valid {
		return nil, apperr.ErrUnauthorized
	}
	return claims, nil
}
