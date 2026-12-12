/*
============================================================

	Package handler (health) — endpoint kesehatan container.
	Endpoint ini sengaja DI LUAR /api/v1 dan TANPA envelope:
	healthcheck Docker/Podman hanya butuh status code 200 cepat,
	tanpa dependensi pada logika aplikasi.
	============================================================
*/
package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// HealthHandler menangani endpoint kesehatan.
type HealthHandler struct{}

// NewHealthHandler membuat HealthHandler.
func NewHealthHandler() *HealthHandler {
	return &HealthHandler{}
}

// Health menangani GET /healthz.
func (h *HealthHandler) Health(c *gin.Context) {
	// Response polos, bukan envelope {success,data,message} —
	// kontrak khusus yang sudah disepakati di dokumen planning.
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}
