package router

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/config"
	"example.com/gin-api/internal/handler"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
	"example.com/gin-api/internal/service"
)

// stubAuth adalah AuthService tiruan untuk test router.
type stubAuth struct{}

func (stubAuth) Register(_ context.Context, _, _, _ string) (*model.User, error) {
	return nil, nil
}
func (stubAuth) Login(_ context.Context, _, _ string) (string, *model.User, error) {
	return "", nil, nil
}
func (stubAuth) ParseToken(_ context.Context, raw string) (*service.Claims, error) {
	if raw == "admin-token" {
		return &service.Claims{UserID: 1, Role: model.RoleAdmin}, nil
	}
	if raw == "user-token" {
		return &service.Claims{UserID: 2, Role: model.RoleUser}, nil
	}
	return nil, errUnauthorized
}

var errUnauthorized = errTest("unauthorized")

type errTest string

func (e errTest) Error() string { return string(e) }

// stubProduct adalah ProductService tiruan.
type stubProduct struct{}

func (stubProduct) List(_ context.Context, _ repository.ProductFilter, _, _ int) (*service.PageResult, error) {
	return &service.PageResult{}, nil
}
func (stubProduct) Get(_ context.Context, id int64) (*model.Product, error) {
	return &model.Product{ID: id, Name: "Produk"}, nil
}
func (stubProduct) Create(_ context.Context, _ int64, p model.Product) (*model.Product, error) {
	return &p, nil
}
func (stubProduct) Update(_ context.Context, id int64, p model.Product) (*model.Product, error) {
	p.ID = id
	return &p, nil
}
func (stubProduct) Delete(_ context.Context, _ int64) error             { return nil }
func (stubProduct) SetImage(_ context.Context, _ int64, _ string) error { return nil }

func newTestEngine() *gin.Engine {
	gin.SetMode(gin.TestMode)
	cfg := &config.Config{
		CORSOrigins: []string{"http://localhost:3000"},
		UploadDir:   "uploads",
		MaxUpload:   1 << 20,
	}
	return New(Deps{
		Auth:    stubAuth{},
		Health:  handler.NewHealthHandler(nil),
		AuthH:   handler.NewAuthHandler(stubAuth{}),
		Product: handler.NewProductHandler(stubProduct{}, cfg.UploadDir, cfg.MaxUpload),
		Cfg:     cfg,
	})
}

func TestHealthEndpoint(t *testing.T) {
	r := newTestEngine()
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/health", nil))
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", w.Code)
	}
}

// TestProtectedRouteWithoutToken memastikan route admin menolak tanpa token.
func TestProtectedRouteWithoutToken(t *testing.T) {
	r := newTestEngine()
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/admin/products", nil)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401", w.Code)
	}
}

// TestProtectedRouteWithUserToken memastikan role user DITOLAK di route admin.
func TestProtectedRouteWithUserToken(t *testing.T) {
	r := newTestEngine()
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/admin/products", nil)
	req.Header.Set("Authorization", "Bearer user-token")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusForbidden {
		t.Fatalf("status = %d, want 403", w.Code)
	}
}

// TestNoRoute memastikan path tak dikenal dijawab 404 terstruktur.
func TestNoRoute(t *testing.T) {
	r := newTestEngine()
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, "/tidak-ada", nil))
	if w.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want 404", w.Code)
	}
}
