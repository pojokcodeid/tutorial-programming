/*
============================================================

	cmd/api — titik masuk aplikasi.
	Alur: config → database → repository → service → router →
	     server + graceful shutdown.
	============================================================
*/
package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/config"
	"example.com/gin-api/internal/database"
	"example.com/gin-api/internal/handler"
	"example.com/gin-api/internal/repository"
	"example.com/gin-api/internal/router"
	"example.com/gin-api/internal/server"
	"example.com/gin-api/internal/service"
)

func main() {
	// Mode produksi mengurangi log debug bawaan Gin.
	if os.Getenv("APP_ENV") == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// 1) Konfigurasi dari environment / .env
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("konfigurasi gagal: %v", err)
	}

	// 2) Koneksi database + connection pool
	db, err := database.Open(cfg)
	if err != nil {
		log.Fatalf("database gagal: %v", err)
	}
	defer db.Close()
	log.Println("terhubung ke MariaDB")

	// 3) Wiring: repository → service → handler (dependency injection manual).
	//    Dependensi dibuat di sini, bukan di dalam handler — membuat
	//    tiap lapisan mudah diganti saat testing.
	userRepo := repository.NewUserRepository(db)
	productRepo := repository.NewProductRepository(db)

	authSvc := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.JWTExpiry)
	productSvc := service.NewProductService(productRepo)

	// 4) Bangun router.
	engine := router.New(router.Deps{
		Auth:    authSvc,
		Health:  handler.NewHealthHandler(db),
		AuthH:   handler.NewAuthHandler(authSvc),
		Product: handler.NewProductHandler(productSvc, cfg.UploadDir, cfg.MaxUpload),
		Cfg:     cfg,
	})

	// 5) Jalankan server dengan graceful shutdown.
	if err := server.Run(engine, ":"+cfg.Port); err != nil {
		log.Fatalf("server gagal: %v", err)
	}
}
