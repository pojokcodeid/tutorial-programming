/*
============================================================

	cmd/server — titik masuk aplikasi SimplePOS.

	Alur: config → buka database + tunggu siap → wiring
	repository → service → handler → route → http.Server
	dengan timeout → graceful shutdown saat SIGINT/SIGTERM.

	Wiring dilakukan MANUAL di sini (bukan pakai framework
	dependency injection) supaya terlihat jelas siapa memakai siapa —
	persis yang dibahas di bab Fondasi Backend.
	============================================================
*/
package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"

	"example.com/simplepos/internal/config"
	"example.com/simplepos/internal/database"
	"example.com/simplepos/internal/handler"
	"example.com/simplepos/internal/middleware"
	"example.com/simplepos/internal/model"
	"example.com/simplepos/internal/repository"
	"example.com/simplepos/internal/service"
)

func main() {
	// 1) Konfigurasi dari environment (PORT, DB_DSN, JWT_SECRET, ...).
	cfg := config.Load()
	if cfg.AppMode == "release" {
		gin.SetMode(gin.ReleaseMode) // kurangi log debug bawaan Gin
	}

	// 2) Siapkan pool koneksi, lalu tunggu MariaDB benar-benar siap.
	//    Saat start bareng di container, ping pertama sering gagal —
	//    WaitDB memberi waktu (retry berbatas) alih-alih langsung crash.
	db, err := database.Open(cfg.DBDSN)
	if err != nil {
		log.Fatalf("database gagal: %v", err)
	}
	defer db.Close()

	if err := config.WaitDB(db); err != nil {
		log.Fatalf("menunggu database: %v", err)
	}
	log.Println("terhubung ke MariaDB")

	// 3) Wiring: repository → service → handler.
	//    Dependensi dibuat di sini, bukan di dalam handler, supaya
	//    tiap lapisan mudah diganti saat testing.
	userRepo := repository.NewUserRepository(db)
	categoryRepo := repository.NewCategoryRepository(db)
	productRepo := repository.NewProductRepository(db)
	transactionRepo := repository.NewTransactionRepository(db)
	reportRepo := repository.NewReportRepository(db)

	authSvc := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.JWTExpiry)
	categorySvc := service.NewCategoryService(categoryRepo)
	productSvc := service.NewProductService(productRepo)
	transactionSvc := service.NewTransactionService(transactionRepo)
	reportSvc := service.NewReportService(reportRepo)

	authH := handler.NewAuthHandler(authSvc)
	categoryH := handler.NewCategoryHandler(categorySvc)
	productH := handler.NewProductHandler(productSvc)
	transactionH := handler.NewTransactionHandler(transactionSvc)
	reportH := handler.NewReportHandler(reportSvc)
	healthH := handler.NewHealthHandler()

	// 4) Route.
	engine := registerRoutes(engineDeps{
		cfg:         cfg,
		auth:        authH,
		category:    categoryH,
		product:     productH,
		transaction: transactionH,
		report:      reportH,
		health:      healthH,
	})

	// 5) HTTP server dengan timeout agar request nakal tidak
	//    menggantung dan menghabiskan koneksi.
	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           engine,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      30 * time.Second, // ekspor laporan boleh agak lama
		IdleTimeout:       60 * time.Second,
	}

	// Jalankan server di goroutine agar main bisa menunggu sinyal.
	errCh := make(chan error, 1)
	go func() {
		log.Printf("server berjalan di http://localhost:%s (mode %s)", cfg.Port, cfg.AppMode)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			errCh <- err
		}
	}()

	// 6) Graceful shutdown: hentikan penerimaan request baru, tunggu
	//    yang sedang berjalan (termasuk checkout) selesai, lalu tutup.
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	select {
	case err := <-errCh:
		log.Fatalf("server gagal: %v", err)
	case <-ctx.Done():
	}

	log.Println("menerima sinyal berhenti — menutup server dengan aman...")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Fatalf("gagal shutdown: %v", err)
	}
	log.Println("server berhenti")
}

// engineDeps adalah kumpulan dependensi yang dibutuhkan router.
type engineDeps struct {
	cfg         *config.Config
	auth        *handler.AuthHandler
	category    *handler.CategoryHandler
	product     *handler.ProductHandler
	transaction *handler.TransactionHandler
	report      *handler.ReportHandler
	health      *handler.HealthHandler
}

// registerRoutes memasang seluruh route + middleware.
// Susunan middleware menentukan urutan: Logging (global) → Auth
// (grup logged) → RequireRole (grup admin turunan dari logged).
func registerRoutes(d engineDeps) *gin.Engine {
	r := gin.New()
	r.Use(gin.Recovery())       // panic tidak boleh menjatuhkan server
	r.Use(middleware.Logging()) // method, path, status, durasi (kecuali /healthz)

	// Healthcheck di luar /api/v1 dan tanpa autentikasi — dipakai
	// Docker/Podman untuk menentukan container sehat.
	r.GET("/healthz", d.health.Health)

	// Semua endpoint aplikasi berada di bawah prefix versi agar
	// kontrak lama tidak pecah saat nanti ada /api/v2.
	api := r.Group("/api/v1")
	{
		// --- Publik ---
		api.POST("/auth/login", d.auth.Login)

		// --- Perlu token valid (semua peran) ---
		logged := api.Group("", middleware.Auth([]byte(d.cfg.JWTSecret)))
		{
			logged.GET("/auth/me", d.auth.Me)

			logged.GET("/categories", d.category.List)
			logged.POST("/categories", middleware.RequireRole(model.RoleAdmin), d.category.Create)
			logged.PUT("/categories/:id", middleware.RequireRole(model.RoleAdmin), d.category.Update)
			logged.DELETE("/categories/:id", middleware.RequireRole(model.RoleAdmin), d.category.Delete)

			logged.GET("/products", d.product.List)
			logged.GET("/products/barcode/:code", d.product.GetByBarcode)
			logged.POST("/products", middleware.RequireRole(model.RoleAdmin), d.product.Create)
			logged.PUT("/products/:id", middleware.RequireRole(model.RoleAdmin), d.product.Update)
			logged.DELETE("/products/:id", middleware.RequireRole(model.RoleAdmin), d.product.Delete)

			// Checkout dipakai kasir DAN admin — layar POS milik keduanya.
			logged.POST("/transactions", d.transaction.Create)
			logged.GET("/transactions", d.transaction.List)
			logged.GET("/transactions/:id", d.transaction.Get)

			// Laporan & ekspor: khusus admin.
			logged.GET("/reports/summary", middleware.RequireRole(model.RoleAdmin), d.report.Summary)
			logged.GET("/reports/charts", middleware.RequireRole(model.RoleAdmin), d.report.Charts)
			logged.GET("/reports/export", middleware.RequireRole(model.RoleAdmin), d.report.Export)
		}
	}

	// Path tak dikenal tetap memakai envelope agar client tidak
	// mendapat kejutan bentuk respons.
	r.NoRoute(func(c *gin.Context) {
		c.JSON(http.StatusNotFound, gin.H{
			"success": false,
			"data":    nil,
			"message": "route tidak ditemukan",
		})
	})

	return r
}
