package handler

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/middleware"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
	"example.com/gin-api/internal/service"
)

// mockProductService adalah fake ProductService untuk test handler
// tanpa menyentuh database.
type mockProductService struct {
	listFn   func(ctx context.Context, f repository.ProductFilter, page, limit int) (*service.PageResult, error)
	getFn    func(ctx context.Context, id int64) (*model.Product, error)
	createFn func(ctx context.Context, creatorID int64, p model.Product) (*model.Product, error)
	updateFn func(ctx context.Context, id int64, p model.Product) (*model.Product, error)
	deleteFn func(ctx context.Context, id int64) error
	setImgFn func(ctx context.Context, id int64, url string) error
}

func (m *mockProductService) List(ctx context.Context, f repository.ProductFilter, page, limit int) (*service.PageResult, error) {
	return m.listFn(ctx, f, page, limit)
}
func (m *mockProductService) Get(ctx context.Context, id int64) (*model.Product, error) {
	return m.getFn(ctx, id)
}
func (m *mockProductService) Create(ctx context.Context, creatorID int64, p model.Product) (*model.Product, error) {
	return m.createFn(ctx, creatorID, p)
}
func (m *mockProductService) Update(ctx context.Context, id int64, p model.Product) (*model.Product, error) {
	return m.updateFn(ctx, id, p)
}
func (m *mockProductService) Delete(ctx context.Context, id int64) error { return m.deleteFn(ctx, id) }
func (m *mockProductService) SetImage(ctx context.Context, id int64, url string) error {
	return m.setImgFn(ctx, id, url)
}

// withAdmin menambahkan middleware yang menanam klaim admin ke context,
// sehingga handler seolah-olah menerima request dari user admin.
func withAdmin(r *gin.Engine) {
	r.Use(func(c *gin.Context) {
		c.Set("claims", &service.Claims{UserID: 1, Role: model.RoleAdmin})
		c.Next()
	})
}

func newProductRouter(h *ProductHandler, admin bool) *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	if admin {
		withAdmin(r)
	}
	r.GET("/products/:id", h.Get)
	r.POST("/products", h.Create)
	return r
}

func TestProductGet_Success(t *testing.T) {
	mock := &mockProductService{
		getFn: func(ctx context.Context, id int64) (*model.Product, error) {
			return &model.Product{ID: id, Name: "Laptop", Price: 1000, Status: "active"}, nil
		},
	}
	h := NewProductHandler(mock, "uploads", 1<<20)
	r := newProductRouter(h, false)

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/products/7", nil)
	r.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200; body=%s", w.Code, w.Body.String())
	}
	var body struct {
		Success bool `json:"success"`
		Data    struct {
			ID int64 `json:"id"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if !body.Success || body.Data.ID != 7 {
		t.Fatalf("response tidak sesuai: %s", w.Body.String())
	}
}

func TestProductGet_InvalidID(t *testing.T) {
	mock := &mockProductService{
		getFn: func(ctx context.Context, id int64) (*model.Product, error) { return nil, nil },
	}
	h := NewProductHandler(mock, "uploads", 1<<20)
	r := newProductRouter(h, false)

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/products/abc", nil)
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400; body=%s", w.Code, w.Body.String())
	}
}

func TestProductCreate_ValidationError(t *testing.T) {
	mock := &mockProductService{
		createFn: func(ctx context.Context, creatorID int64, p model.Product) (*model.Product, error) {
			return &p, nil
		},
	}
	h := NewProductHandler(mock, "uploads", 1<<20)
	r := newProductRouter(h, true)

	// Harga 0 melanggar binding `gt=0`.
	payload := `{"name":"Laptop","price":0,"stock":1,"status":"active"}`
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/products", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400; body=%s", w.Code, w.Body.String())
	}
	if !strings.Contains(w.Body.String(), "errors") {
		t.Fatalf("response validasi harus memuat field errors: %s", w.Body.String())
	}
}

func TestProductCreate_Success(t *testing.T) {
	mock := &mockProductService{
		createFn: func(ctx context.Context, creatorID int64, p model.Product) (*model.Product, error) {
			p.ID = 99
			return &p, nil
		},
	}
	h := NewProductHandler(mock, "uploads", 1<<20)
	r := newProductRouter(h, true)

	payload := `{"name":"Laptop","price":1000,"stock":1,"status":"active"}`
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/products", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("status = %d, want 201; body=%s", w.Code, w.Body.String())
	}
}

// TestProductCreate_NoClaims memastikan handler menolak bila klaim tidak ada
// (mis. dipanggil tanpa middleware Auth).
func TestProductCreate_NoClaims(t *testing.T) {
	mock := &mockProductService{
		createFn: func(ctx context.Context, creatorID int64, p model.Product) (*model.Product, error) {
			return &p, nil
		},
	}
	h := NewProductHandler(mock, "uploads", 1<<20)
	r := newProductRouter(h, false) // TANPA middleware klaim admin

	payload := `{"name":"Laptop","price":1000,"stock":1,"status":"active"}`
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/products", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401; body=%s", w.Code, w.Body.String())
	}
}

// TestRequestIDPropagation memastikan request ID terbaca di context handler.
func TestRequestIDPropagation(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.Use(middleware.RequestID())
	r.GET("/ping", func(c *gin.Context) {
		c.String(200, middleware.GetRequestID(c))
	})

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/ping", nil)
	req.Header.Set("X-Request-ID", "abc-123")
	r.ServeHTTP(w, req)

	if w.Body.String() != "abc-123" {
		t.Fatalf("request ID = %q, want abc-123", w.Body.String())
	}
	if w.Header().Get("X-Request-ID") != "abc-123" {
		t.Fatalf("header X-Request-ID tidak ikut dikirim")
	}
}
