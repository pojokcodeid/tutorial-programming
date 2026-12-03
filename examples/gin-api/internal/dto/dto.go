/*
============================================================

	Package dto — Data Transfer Object untuk request (dan beberapa
	response khusus). Memisahkan bentuk payload HTTP dari model
	database sehingga keduanya bisa berkembang tanpa saling
	mengikat. Tag `binding` dipakai Gin untuk binding + validasi.
	============================================================
*/
package dto

import "example.com/gin-api/internal/model"

/* ---------- Auth ---------- */

// RegisterRequest adalah payload POST /api/v1/auth/register.
type RegisterRequest struct {
	Username string `json:"username" binding:"required,min=3,max=50"`
	Email    string `json:"email"    binding:"required,email,max=100"`
	Password string `json:"password" binding:"required,min=8,max=72"`
}

// LoginRequest adalah payload POST /api/v1/auth/login.
type LoginRequest struct {
	Username string `json:"username" binding:"required"`
	Password string `json:"password" binding:"required"`
}

// AuthResponse adalah response login/register yang membawa token JWT.
type AuthResponse struct {
	Token string      `json:"token"`
	User  *model.User `json:"user"`
}

/* ---------- Product ---------- */

// CreateProductRequest adalah payload POST /api/v1/products.
type CreateProductRequest struct {
	Name        string `json:"name"        binding:"required,min=3,max=100,safe_text"`
	Description string `json:"description" binding:"max=1000,safe_text"`
	Price       int64  `json:"price"       binding:"required,gt=0"`
	Stock       int    `json:"stock"       binding:"required,gte=0"`
	Status      string `json:"status"      binding:"required,oneof=active inactive"`
}

// UpdateProductRequest adalah payload PUT /api/v1/products/:id.
// Semua field wajib karena PUT bersifat replace penuh.
type UpdateProductRequest struct {
	Name        string `json:"name"        binding:"required,min=3,max=100,safe_text"`
	Description string `json:"description" binding:"max=1000,safe_text"`
	Price       int64  `json:"price"       binding:"required,gt=0"`
	Stock       int    `json:"stock"       binding:"required,gte=0"`
	Status      string `json:"status"      binding:"required,oneof=active inactive"`
}

// ListProductQuery adalah query string GET /api/v1/products.
type ListProductQuery struct {
	Page   int    `form:"page"   binding:"omitempty,min=1,max=1000000"`
	Limit  int    `form:"limit"  binding:"omitempty,min=1,max=100"`
	Status string `form:"status" binding:"omitempty,oneof=active inactive"`
	Sort   string `form:"sort"   binding:"omitempty,oneof=name price stock created_at"`
	Order  string `form:"order"  binding:"omitempty,oneof=asc desc"`
	Search string `form:"q"      binding:"max=100"`
}

// IDParam adalah path parameter /:id yang divalidasi lewat binding URI.
type IDParam struct {
	ID int64 `uri:"id" binding:"required,gt=0"`
}
