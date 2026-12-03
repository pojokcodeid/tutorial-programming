package handler

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/apperr"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/response"
	"example.com/gin-api/internal/service"
)

// mockAuthService adalah fake AuthService untuk test handler auth.
type mockAuthService struct {
	registerFn func(ctx context.Context, username, email, password string) (*model.User, error)
	loginFn    func(ctx context.Context, username, password string) (string, *model.User, error)
	parseFn    func(ctx context.Context, raw string) (*service.Claims, error)
}

func (m *mockAuthService) Register(ctx context.Context, username, email, password string) (*model.User, error) {
	return m.registerFn(ctx, username, email, password)
}
func (m *mockAuthService) Login(ctx context.Context, username, password string) (string, *model.User, error) {
	return m.loginFn(ctx, username, password)
}
func (m *mockAuthService) ParseToken(ctx context.Context, raw string) (*service.Claims, error) {
	return m.parseFn(ctx, raw)
}

func newAuthRouter(h *AuthHandler) *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.POST("/auth/register", h.Register)
	r.POST("/auth/login", h.Login)
	return r
}

func TestAuthRegister_ValidationError(t *testing.T) {
	mock := &mockAuthService{
		registerFn: func(ctx context.Context, u, e, p string) (*model.User, error) { return nil, nil },
	}
	r := newAuthRouter(NewAuthHandler(mock))

	// Password pendek melanggar binding min=8.
	payload := `{"username":"budi","email":"budi@mail.com","password":"pendek"}`
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/auth/register", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400; body=%s", w.Code, w.Body.String())
	}
}

func TestAuthRegister_Success(t *testing.T) {
	mock := &mockAuthService{
		registerFn: func(ctx context.Context, u, e, p string) (*model.User, error) {
			return &model.User{ID: 1, Username: u, Email: e, Role: model.RoleUser}, nil
		},
	}
	r := newAuthRouter(NewAuthHandler(mock))

	payload := `{"username":"budi","email":"budi@mail.com","password":"rahasia123"}`
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/auth/register", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("status = %d, want 201; body=%s", w.Code, w.Body.String())
	}
}

func TestAuthLogin_Unauthorized(t *testing.T) {
	mock := &mockAuthService{
		loginFn: func(ctx context.Context, u, p string) (string, *model.User, error) {
			return "", nil, apperr.ErrUnauthorized
		},
	}
	r := newAuthRouter(NewAuthHandler(mock))

	payload := `{"username":"budi","password":"salah"}`
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401; body=%s", w.Code, w.Body.String())
	}

	var body struct {
		Success bool   `json:"success"`
		Message string `json:"message"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if body.Success {
		t.Fatalf("success harus false untuk login gagal")
	}
}

func TestAuthLogin_Success(t *testing.T) {
	mock := &mockAuthService{
		loginFn: func(ctx context.Context, u, p string) (string, *model.User, error) {
			return "token-xyz", &model.User{ID: 1, Username: u, Role: model.RoleUser}, nil
		},
	}
	r := newAuthRouter(NewAuthHandler(mock))

	payload := `{"username":"budi","password":"rahasia123"}`
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200; body=%s", w.Code, w.Body.String())
	}
	var body struct {
		Data struct {
			Token string `json:"token"`
		} `json:"data"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if body.Data.Token != "token-xyz" {
		t.Fatalf("token = %q, want token-xyz", body.Data.Token)
	}
}

// TestRespondError_Internal memastikan error tak dikenal tidak membocorkan detail.
func TestRespondError_Internal(t *testing.T) {
	gin.SetMode(gin.TestMode)
	w := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(w)
	c.Request = httptest.NewRequest(http.MethodGet, "/x", nil)

	internal := errors.New("koneksi database gagal: password root salah")
	response.RespondError(c, internal)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want 500", w.Code)
	}
	if bytes.Contains(w.Body.Bytes(), []byte("password root salah")) {
		t.Fatalf("detail internal bocor ke client: %s", w.Body.String())
	}
}
