/*
============================================================

	Package handler (product) — lapisan HTTP untuk produk.
	Menangani binding request (JSON, query, path), memanggil
	service, lalu membungkusnya dalam envelope response.
	============================================================
*/
package handler

import (
	"github.com/gin-gonic/gin"

	"example.com/simplepos/internal/dto"
	"example.com/simplepos/internal/response"
	"example.com/simplepos/internal/service"
)

// ProductHandler menangani endpoint produk.
type ProductHandler struct {
	products service.ProductService
}

// NewProductHandler membuat ProductHandler dengan dependensinya.
func NewProductHandler(products service.ProductService) *ProductHandler {
	return &ProductHandler{products: products}
}

// List menangani GET /api/v1/products?search=&category_id=&page=&limit=
// Responsnya {items,total,page,limit} agar frontend bisa membangun
// paginasi tanpa menghitung ulang total di sisi klien.
func (h *ProductHandler) List(c *gin.Context) {
	var q dto.ListProductQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.ValidationError(c, err)
		return
	}

	page, err := h.products.List(c.Request.Context(), service.ProductFilter{
		Search:     q.Search,
		CategoryID: q.CategoryID,
		Page:       q.Page,
		Limit:      q.Limit,
	})
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "daftar produk", page)
}

// GetByBarcode menangani GET /api/v1/products/barcode/:code.
// Dipanggil hook scanner barcode di frontend; produk tidak ada
// → 404 supaya UI bisa langsung menampilkan "barcode tidak dikenal".
func (h *ProductHandler) GetByBarcode(c *gin.Context) {
	product, err := h.products.GetByBarcode(c.Request.Context(), c.Param("code"))
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "ok", product)
}

// Create menangani POST /api/v1/products (admin) → 201.
func (h *ProductHandler) Create(c *gin.Context) {
	var in dto.CreateProductRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	product, err := h.products.Create(c.Request.Context(), in)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.Created(c, "produk dibuat", product)
}

// Update menangani PUT /api/v1/products/:id (admin).
// Boleh mengirim sebagian field saja — field yang tidak dikirim
// tidak berubah (lihat service.ProductService.Update).
func (h *ProductHandler) Update(c *gin.Context) {
	id, err := dto.ParseID(c.Param("id"))
	if err != nil {
		response.RespondError(c, err)
		return
	}

	var in dto.UpdateProductRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	product, err := h.products.Update(c.Request.Context(), id, in)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "produk diperbarui", product)
}

// Delete menangani DELETE /api/v1/products/:id (admin) → 204.
func (h *ProductHandler) Delete(c *gin.Context) {
	id, err := dto.ParseID(c.Param("id"))
	if err != nil {
		response.RespondError(c, err)
		return
	}
	if err := h.products.Delete(c.Request.Context(), id); err != nil {
		response.RespondError(c, err)
		return
	}
	response.NoContent(c)
}
