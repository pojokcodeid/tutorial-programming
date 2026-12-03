/*
============================================================

	Package router — merangkai seluruh route, middleware, dan
	validator kustom. Dipisah dari main.go supaya main hanya
	menjalankan server, bukan mengurus detail routing.
	============================================================
*/
package router

import (
	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"

	"example.com/gin-api/internal/config"
	"example.com/gin-api/internal/dto"
	"example.com/gin-api/internal/handler"
	"example.com/gin-api/internal/middleware"
	"example.com/gin-api/internal/service"
)

// Deps adalah seluruh dependensi yang dibutuhkan router.
type Deps struct {
	Auth    service.AuthService
	Health  *handler.HealthHandler
	AuthH   *handler.AuthHandler
	Product *handler.ProductHandler
	Cfg     *config.Config
}

// New membangun Gin engine lengkap dengan seluruh route & middleware.
func New(d Deps) *gin.Engine {
	dto.RegisterValidators() // pastikan validasi kustom terdaftar

	// gin.New() tanpa Logger/Recovery bawaan: kita memasang milik
	// sendiri (Logging + RequestID) agar urutannya terkendali, dan
	// menambahkan Recovery agar panic tidak menjatuhkan server.
	r := gin.New()
	r.Use(gin.Recovery())

	// Middleware GLOBAL — berlaku untuk semua route.
	r.Use(middleware.RequestID())
	r.Use(middleware.Logging())
	r.Use(middleware.CORS(d.Cfg.CORSOrigins))

	if d.Cfg.TrustProxy {
		_ = r.SetTrustedProxies([]string{"127.0.0.1", "::1"})
	} else {
		_ = r.SetTrustedProxies(nil) // jangan percaya header X-Forwarded-For
	}

	// Static file: gambar produk yang diunggah.
	r.Static("/uploads", d.Cfg.UploadDir)

	// Route dasar.
	r.GET("/", func(c *gin.Context) {
		c.JSON(200, gin.H{"message": "Gin API berjalan", "docs": "/api/v1"})
	})
	r.GET("/health", d.Health.Live)
	r.GET("/ready", d.Health.Ready)

	// --- Group /api/v1 ---
	api := r.Group("/api/v1")
	{
		// Auth: publik, tapi login dibatasi rate limit (anti brute force).
		auth := api.Group("/auth")
		{
			auth.POST("/register", d.AuthH.Register)
			auth.POST("/login", middleware.RateLimit(rate.Limit(5), 10), d.AuthH.Login)
		}

		// Publik: membaca produk.
		api.GET("/products", d.Product.List)
		api.GET("/products/:id", d.Product.Get)

		// Login diperlukan.
		logged := api.Group("", middleware.Auth(d.Auth))
		{
			logged.GET("/auth/me", d.AuthH.Me)
			logged.GET("/profile", d.AuthH.Profile)

			// Admin saja: menulis produk.
			admin := logged.Group("/admin", middleware.RequireRole("admin"))
			{
				admin.POST("/products", d.Product.Create)
				admin.PUT("/products/:id", d.Product.Update)
				admin.DELETE("/products/:id", d.Product.Delete)
				admin.POST("/products/:id/image", d.Product.UploadImage)
			}
		}
	}

	// Handler untuk path yang tidak dikenal.
	r.NoRoute(func(c *gin.Context) {
		c.JSON(404, gin.H{"success": false, "message": "route tidak ditemukan", "data": nil})
	})
	r.NoMethod(func(c *gin.Context) {
		c.JSON(405, gin.H{"success": false, "message": "method tidak diizinkan", "data": nil})
	})

	return r
}
