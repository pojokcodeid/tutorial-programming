/*
============================================================

	Package handler (health) — endpoint health & readiness check.
	Health = proses hidup; Readiness = sudah siap melayani (DB OK).
	Dipakai Docker/Podman healthcheck dan reverse proxy.
	============================================================
*/
package handler

import (
	"context"
	"database/sql"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

// HealthHandler menangani endpoint kesehatan.
type HealthHandler struct {
	db *sql.DB
}

// NewHealthHandler membuat HealthHandler dengan koneksi database.
func NewHealthHandler(db *sql.DB) *HealthHandler {
	return &HealthHandler{db: db}
}

// Live menangani GET /health — hanya membuktikan proses berjalan.
func (h *HealthHandler) Live(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

// Ready menangani GET /ready — memastikan database benar-benar terjangkau.
func (h *HealthHandler) Ready(c *gin.Context) {
	ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
	defer cancel()

	if err := h.db.PingContext(ctx); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "unavailable", "database": "down"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ready", "database": "up"})
}
