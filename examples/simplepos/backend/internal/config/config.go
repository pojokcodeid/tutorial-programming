/*
============================================================

	Package config — membaca konfigurasi aplikasi dari environment
	(pola 12-factor). Setiap nilai punya fallback agar aplikasi bisa
	dijalankan lokal tanpa menyiapkan .env terlebih dahulu.

	Di sini juga ada WaitDB: penunggu kesiapan database dengan retry
	berbatas, dipanggil main.go tepat setelah koneksi dibuka.
	============================================================
*/
package config

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"os"
	"strconv"
	"time"
)

// Config adalah kumpulan seluruh konfigurasi aplikasi.
type Config struct {
	Port      string // port HTTP API, contoh: 8081
	DBDSN     string // DSN go-sql-driver, contoh: user:pass@tcp(host:3306)/db
	JWTSecret string // kunci rahasia tanda tangan JWT (HS256)
	JWTExpiry time.Duration
	AppMode   string // "release" | "debug"
}

// Load membaca konfigurasi dari environment variable.
func Load() *Config {
	secret := env("JWT_SECRET", "simplepos-dev-secret")
	if secret == "simplepos-dev-secret" {
		log.Println("[config] PERINGATAN: memakai JWT_SECRET default — ganti sebelum produksi!")
	}

	// JWT_EXPIRES_HOURS dinilai manusiawi (jam), bukan detik:
	// lebih mudah dijelaskan di dokumentasi dan .env.example.
	hours, err := strconv.Atoi(env("JWT_EXPIRES_HOURS", "24"))
	if err != nil || hours <= 0 {
		log.Printf("[config] JWT_EXPIRES_HOURS tidak valid (%q), memakai 24 jam",
			os.Getenv("JWT_EXPIRES_HOURS"))
		hours = 24
	}

	mode := env("APP_MODE", "release")
	if mode != "release" && mode != "debug" {
		log.Printf("[config] APP_MODE tidak dikenal (%q), memakai release", mode)
		mode = "release"
	}

	return &Config{
		Port:      env("PORT", "8081"),
		DBDSN:     env("DB_DSN", "simplepos:simplepos-local@tcp(localhost:3306)/simplepos?parseTime=true&charset=utf8mb4&loc=Local"),
		JWTSecret: secret,
		JWTExpiry: time.Duration(hours) * time.Hour,
		AppMode:   mode,
	}
}

// env membaca key dari environment; bila belum diset atau kosong,
// pakai fallback. Hanya variabel yang memang wajib diubah di
// produksi (JWT_SECRET, DB_DSN) yang perlu diset secara eksplisit.
func env(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return fallback
}

// WaitDB menunggu database benar-benar siap dengan retry berbatas
// (30 kali, tiap 2 detik). Dibutuhkan saat start bareng di compose:
// proses API bisa keburu jalan sebelum MariaDB selesai boot, sehingga
// ping pertama hampir pasti gagal — itu bukan alasan untuk crash
// tanpa mencoba sama sekali.
func WaitDB(db *sql.DB) error {
	const (
		attempts = 30
		delay    = 2 * time.Second
	)

	var err error
	for i := 1; i <= attempts; i++ {
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		err = db.PingContext(ctx)
		cancel()
		if err == nil {
			return nil
		}
		log.Printf("[db] database belum siap (percobaan %d/%d): %v", i, attempts, err)
		if i < attempts {
			time.Sleep(delay)
		}
	}
	return fmt.Errorf("database tetap tidak siap setelah %d percobaan: %w", attempts, err)
}
