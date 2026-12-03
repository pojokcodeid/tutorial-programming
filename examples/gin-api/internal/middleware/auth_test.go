package middleware

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/service"
)

// stubAuth adalah AuthService tiruan untuk test middleware.
type stubAuth struct {
	role   string
	userID int64
	err    bool
}

func (s *stubAuth) Register(_ context.Context, _, _, _ string) (*model.User, error) {
	return nil, errors.New("tidak dipakai")
}
func (s *stubAuth) Login(_ context.Context, _, _ string) (string, *model.User, error) {
	return "", nil, errors.New("tidak dipakai")
}
func (s *stubAuth) ParseToken(_ context.Context, _ string) (*service.Claims, error) {
	if s.err {
		return nil, errors.New("token tidak valid")
	}
	return &service.Claims{UserID: s.userID, Role: s.role}, nil
}

// pastikan stub memenuhi interface AuthService.
var _ service.AuthService = (*stubAuth)(nil)

func newTestEngine(auth service.AuthService, role string) *gin.Engine {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	protected := r.Group("/admin", Auth(auth), RequireRole(role))
	protected.GET("/x", func(c *gin.Context) {
		claims := ClaimsFromContext(c)
		c.JSON(200, gin.H{"user_id": claims.UserID, "role": claims.Role})
	})
	return r
}

func TestAuth_MissingToken(t *testing.T) {
	r := newTestEngine(&stubAuth{}, "admin")

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/admin/x", nil)
	r.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401", w.Code)
	}
}

func TestAuth_InvalidToken(t *testing.T) {
	r := newTestEngine(&stubAuth{err: true}, "admin")

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/admin/x", nil)
	req.Header.Set("Authorization", "Bearer rusak")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401", w.Code)
	}
}

func TestRequireRole_Forbidden(t *testing.T) {
	// Token valid tapi peran "user" → ditolak untuk role admin.
	r := newTestEngine(&stubAuth{role: model.RoleUser}, "admin")

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/admin/x", nil)
	req.Header.Set("Authorization", "Bearer ok")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusForbidden {
		t.Fatalf("status = %d, want 403", w.Code)
	}
}

func TestRequireRole_Allowed(t *testing.T) {
	r := newTestEngine(&stubAuth{role: model.RoleAdmin, userID: 5}, "admin")

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/admin/x", nil)
	req.Header.Set("Authorization", "Bearer ok")
	r.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200; body=%s", w.Code, w.Body.String())
	}
}
