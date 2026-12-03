/*
============================================================

	Package middleware — CORS & Rate Limiting.
	- CORS: mengizinkan origin tertentu secara eksplisit.
	- RateLimit: membatasi jumlah request per IP (dipakai pada
	  endpoint sensitif seperti login untuk melawan brute force).
	============================================================
*/
package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"

	"example.com/gin-api/internal/response"
)

// CORS mengirim header CORS sesuai daftar origin yang diizinkan.
// Origin yang tidak dikenal TIDAK mendapat izin (tidak memakai "*").
func CORS(allowedOrigins []string) gin.HandlerFunc {
	allowed := make(map[string]bool, len(allowedOrigins))
	for _, o := range allowedOrigins {
		allowed[o] = true
	}
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if origin != "" && allowed[origin] {
			c.Header("Access-Control-Allow-Origin", origin)
			c.Header("Vary", "Origin")
			c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
			c.Header("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Request-ID")
			c.Header("Access-Control-Max-Age", "600")
		}
		// Preflight OPTIONS dijawab tanpa masuk ke handler.
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

// rateLimiter menyimpan limiter per IP (dibersihkan berkala agar tidak bocor memori).
type rateLimiter struct {
	mu       sync.Mutex
	limiters map[string]*rate.Limiter
	rate     rate.Limit
	burst    int
}

func newRateLimiter(r rate.Limit, burst int) *rateLimiter {
	rl := &rateLimiter{
		limiters: make(map[string]*rate.Limiter),
		rate:     r,
		burst:    burst,
	}
	// Bersihkan entri yang sudah lama tidak dipakai.
	go func() {
		for range time.Tick(10 * time.Minute) {
			rl.mu.Lock()
			rl.limiters = make(map[string]*rate.Limiter)
			rl.mu.Unlock()
		}
	}()
	return rl
}

func (rl *rateLimiter) get(key string) *rate.Limiter {
	rl.mu.Lock()
	defer rl.mu.Unlock()
	l, ok := rl.limiters[key]
	if !ok {
		l = rate.NewLimiter(rl.rate, rl.burst)
		rl.limiters[key] = l
	}
	return l
}

// RateLimit membatasi request per IP. r = request per detik, burst = kuota tambahan.
// Cocok dipasang hanya pada endpoint tertentu (mis. login).
func RateLimit(r rate.Limit, burst int) gin.HandlerFunc {
	limiter := newRateLimiter(r, burst)
	return func(c *gin.Context) {
		if !limiter.get(c.ClientIP()).Allow() {
			response.Error(c, http.StatusTooManyRequests, "terlalu banyak permintaan, coba lagi nanti")
			c.Abort()
			return
		}
		c.Next()
	}
}
