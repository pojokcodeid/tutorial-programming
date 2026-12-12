/*
============================================================

	Package handler (category) — lapisan HTTP untuk kategori.
	Pembatasan peran (admin) dilakukan middleware RequireRole di
	route; handler cukup memanggil service dan membungkus hasilnya
	dalam envelope response.
	============================================================
*/
package handler

import (
	"github.com/gin-gonic/gin"

	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/response"
	"example.com/simplepos/internal/service"
)

// CategoryHandler menangani endpoint kategori.
type CategoryHandler struct {
	categories service.CategoryService
}

// NewCategoryHandler membuat CategoryHandler dengan dependensinya.
func NewCategoryHandler(categories service.CategoryService) *CategoryHandler {
	return &CategoryHandler{categories: categories}
}

// List menangani GET /api/v1/categories (semua yang login).
func (h *CategoryHandler) List(c *gin.Context) {
	items, err := h.categories.List(c.Request.Context())
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "daftar kategori", items)
}

// Create menangani POST /api/v1/categories (admin).
func (h *CategoryHandler) Create(c *gin.Context) {
	var in dto.CreateCategoryRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	category, err := h.categories.Create(c.Request.Context(), in.Name)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.Created(c, "kategori dibuat", category)
}

// Update menangani PUT /api/v1/categories/:id (admin).
func (h *CategoryHandler) Update(c *gin.Context) {
	id, err := dto.ParseID(c.Param("id"))
	if err != nil {
		response.RespondError(c, err)
		return
	}

	var in dto.UpdateCategoryRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	category, err := h.categories.Update(c.Request.Context(), id, in.Name)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "kategori diperbarui", category)
}

// Delete menangani DELETE /api/v1/categories/:id (admin) → 204.
// Aman dipanggil walau kategori masih dipakai: skema memakai
// ON DELETE SET NULL, produknya hanya kehilangan kategori.
func (h *CategoryHandler) Delete(c *gin.Context) {
	id, err := dto.ParseID(c.Param("id"))
	if err != nil {
		response.RespondError(c, err)
		return
	}
	if err := h.categories.Delete(c.Request.Context(), id); err != nil {
		response.RespondError(c, err)
		return
	}
	response.NoContent(c)
}
