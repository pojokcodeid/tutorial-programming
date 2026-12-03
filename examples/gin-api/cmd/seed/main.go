/*
============================================================

	cmd/seed — menanam akun admin untuk development.
	Jalankan: go run ./cmd/seed
	============================================================
*/
package main

import (
	"context"
	"log"

	"golang.org/x/crypto/bcrypt"

	"example.com/gin-api/internal/config"
	"example.com/gin-api/internal/database"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("konfigurasi gagal: %v", err)
	}
	db, err := database.Open(cfg)
	if err != nil {
		log.Fatalf("database gagal: %v", err)
	}
	defer db.Close()

	users := repository.NewUserRepository(db)
	ctx := context.Background()

	// Bila admin sudah ada, tidak dibuat ulang.
	if _, err := users.FindByUsername(ctx, "admin"); err == nil {
		log.Println("akun admin sudah ada — tidak dibuat ulang")
		return
	}

	// Hash password dengan bcrypt (salt acak) — sama seperti service.
	hash, err := bcrypt.GenerateFromPassword([]byte("admin12345"), bcrypt.DefaultCost)
	if err != nil {
		log.Fatalf("hash gagal: %v", err)
	}
	admin := &model.User{
		Username:     "admin",
		Email:        "admin@example.com",
		PasswordHash: string(hash),
		Role:         model.RoleAdmin,
	}
	if err := users.Create(ctx, admin); err != nil {
		log.Fatalf("gagal membuat admin: %v", err)
	}
	log.Println("akun admin dibuat: admin / admin12345")
}
