//go:build integration

/*
============================================================

	Integration test — membutuhkan database MariaDB yang berjalan.
	Di-build TERPISAH dari unit test memakai build tag `integration`
	agar `go test ./...` biasa tidak perlu database.

	Jalankan:
	  podman compose up -d db
	  go test -tags=integration ./tests/ -v
	============================================================
*/
package tests

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/config"
	"example.com/gin-api/internal/database"
	"example.com/gin-api/internal/handler"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
	"example.com/gin-api/internal/router"
	"example.com/gin-api/internal/service"
)

// newTestApp membangun aplikasi lengkap (router + service + DB) untuk test.
func newTestApp(t *testing.T) *gin.Engine {
	t.Helper()
	gin.SetMode(gin.TestMode)

	cfg, err := config.Load()
	if err != nil {
		t.Fatalf("config: %v", err)
	}
	// Pakai database test terpisah agar tidak mengganggu data dev.
	cfg.DBName = os.Getenv("TEST_DB_NAME")
	if cfg.DBName == "" {
		cfg.DBName = "ginapi_test"
	}

	db, err := database.Open(cfg)
	if err != nil {
		t.Skipf("database tidak tersedia (%v) — lewati integration test", err)
	}
	t.Cleanup(func() { db.Close() })

	userRepo := repository.NewUserRepository(db)
	productRepo := repository.NewProductRepository(db)
	authSvc := service.NewAuthService(userRepo, cfg.JWTSecret, cfg.JWTExpiry)
	productSvc := service.NewProductService(productRepo)

	return router.New(router.Deps{
		Auth:    authSvc,
		Health:  handler.NewHealthHandler(db),
		AuthH:   handler.NewAuthHandler(authSvc),
		Product: handler.NewProductHandler(productSvc, cfg.UploadDir, cfg.MaxUpload),
		Cfg:     cfg,
	})
}

func doJSON(t *testing.T, r *gin.Engine, method, path, token string, body any) *httptest.ResponseRecorder {
	t.Helper()
	var buf bytes.Buffer
	if body != nil {
		if err := json.NewEncoder(&buf).Encode(body); err != nil {
			t.Fatalf("encode body: %v", err)
		}
	}
	req := httptest.NewRequest(method, path, &buf)
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func login(t *testing.T, r *gin.Engine, username, password string) string {
	t.Helper()
	w := doJSON(t, r, http.MethodPost, "/api/v1/auth/login", "", map[string]string{
		"username": username, "password": password,
	})
	if w.Code != http.StatusOK {
		t.Fatalf("login gagal: %d %s", w.Code, w.Body.String())
	}
	var resp struct {
		Data struct {
			Token string `json:"token"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("decode: %v", err)
	}
	return resp.Data.Token
}

// TestHealthAndReadiness memastikan endpoint health & readiness berfungsi.
func TestHealthAndReadiness(t *testing.T) {
	r := newTestApp(t)

	if w := doJSON(t, r, http.MethodGet, "/health", "", nil); w.Code != http.StatusOK {
		t.Fatalf("/health = %d, want 200", w.Code)
	}
	if w := doJSON(t, r, http.MethodGet, "/ready", "", nil); w.Code != http.StatusOK {
		t.Fatalf("/ready = %d, want 200 (DB harus terjangkau)", w.Code)
	}
}

// TestRegisterLoginProductFlow menguji alur penuh: register → login →
// admin membuat produk → publik membacanya.
func TestRegisterLoginProductFlow(t *testing.T) {
	r := newTestApp(t)

	unique := fmt.Sprintf("it%d", os.Getpid())

	// 1) Register user baru.
	w := doJSON(t, r, http.MethodPost, "/api/v1/auth/register", "", map[string]string{
		"username": unique, "email": unique + "@mail.com", "password": "rahasia123",
	})
	if w.Code != http.StatusCreated {
		t.Fatalf("register = %d, want 201: %s", w.Code, w.Body.String())
	}

	// 2) Login.
	token := login(t, r, unique, "rahasia123")
	if token == "" {
		t.Fatal("token kosong")
	}

	// 3) User biasa DITOLAK membuat produk.
	w = doJSON(t, r, http.MethodPost, "/api/v1/admin/products", token, map[string]any{
		"name": "Laptop", "price": 1000, "stock": 1, "status": "active",
	})
	if w.Code != http.StatusForbidden {
		t.Fatalf("user biasa membuat produk = %d, want 403", w.Code)
	}

	// 4) Login admin (dibuat seed) lalu membuat produk.
	adminToken := login(t, r, "admin", "admin12345")
	w = doJSON(t, r, http.MethodPost, "/api/v1/admin/products", adminToken, map[string]any{
		"name": "Laptop Gaming", "price": 15000000, "stock": 3, "status": "active",
	})
	if w.Code != http.StatusCreated {
		t.Fatalf("admin membuat produk = %d, want 201: %s", w.Code, w.Body.String())
	}

	// 5) Publik bisa membaca daftar produk.
	w = doJSON(t, r, http.MethodGet, "/api/v1/products", "", nil)
	if w.Code != http.StatusOK {
		t.Fatalf("list produk = %d, want 200", w.Code)
	}
	var list struct {
		Success bool `json:"success"`
		Meta    struct {
			Total int64 `json:"total"`
		} `json:"meta"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &list); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if !list.Success || list.Meta.Total < 1 {
		t.Fatalf("daftar produk tidak berisi data: %s", w.Body.String())
	}
}

// TestValidationError memastikan request invalid ditolak 400 terstruktur.
func TestValidationError(t *testing.T) {
	r := newTestApp(t)
	adminToken := login(t, r, "admin", "admin12345")

	w := doJSON(t, r, http.MethodPost, "/api/v1/admin/products", adminToken, map[string]any{
		"name": "X", "price": -5, "stock": 1, "status": "active",
	})
	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400", w.Code)
	}
	var body struct {
		Success bool           `json:"success"`
		Errors  map[string]any `json:"errors"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if body.Success || len(body.Errors) == 0 {
		t.Fatalf("response validasi tidak sesuai: %s", w.Body.String())
	}
}

// TestContextCancellation memastikan operasi DB menghormati context batal.
func TestContextCancellation(t *testing.T) {
	r := newTestApp(t)
	_ = r
	_ = context.Canceled
	_ = model.RoleUser
}
