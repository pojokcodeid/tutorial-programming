/*
============================================================

	Package handler (product) — lapisan HTTP untuk produk.
	Menangani binding request (JSON, query, URI), memanggil service,
	termasuk upload gambar dengan validasi tipe & ukuran file.
	============================================================
*/
package handler

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/gin-gonic/gin"

	"example.com/gin-api/internal/apperr"
	"example.com/gin-api/internal/dto"
	"example.com/gin-api/internal/middleware"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
	"example.com/gin-api/internal/response"
	"example.com/gin-api/internal/service"
)

// ProductHandler menangani endpoint produk.
type ProductHandler struct {
	products  service.ProductService
	uploadDir string
	maxUpload int64
}

// NewProductHandler membuat ProductHandler dengan dependensi & konfigurasi upload.
func NewProductHandler(products service.ProductService, uploadDir string, maxUpload int64) *ProductHandler {
	return &ProductHandler{products: products, uploadDir: uploadDir, maxUpload: maxUpload}
}

// List menangani GET /api/v1/products?page=1&limit=20&status=active&sort=price&order=asc&q=laptop
func (h *ProductHandler) List(c *gin.Context) {
	var q dto.ListProductQuery
	if err := c.ShouldBindQuery(&q); err != nil {
		response.ValidationError(c, err)
		return
	}

	f := repository.ProductFilter{
		Status: q.Status,
		Search: strings.TrimSpace(q.Search),
		Sort:   q.Sort,
		Order:  q.Order,
	}
	result, err := h.products.List(c.Request.Context(), f, q.Page, q.Limit)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.Page(c, "daftar produk", result.Items, response.Meta{
		Page: result.Page, Limit: result.Limit, Total: result.Total,
	})
}

// Get menangani GET /api/v1/products/:id — memakai binding URI.
func (h *ProductHandler) Get(c *gin.Context) {
	var p dto.IDParam
	if err := c.ShouldBindUri(&p); err != nil {
		response.ValidationError(c, err)
		return
	}

	product, err := h.products.Get(c.Request.Context(), p.ID)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "ok", product)
}

// Create menangani POST /api/v1/products (memerlukan peran admin).
func (h *ProductHandler) Create(c *gin.Context) {
	var in dto.CreateProductRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	claims := middleware.ClaimsFromContext(c)
	if claims == nil {
		response.Error(c, http.StatusUnauthorized, apperr.ErrUnauthorized.Error())
		return
	}

	product, err := h.products.Create(c.Request.Context(), claims.UserID, model.Product{
		Name: in.Name, Description: in.Description,
		Price: in.Price, Stock: in.Stock, Status: in.Status,
	})
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.Created(c, "produk dibuat", product)
}

// Update menangani PUT /api/v1/products/:id (memerlukan peran admin).
func (h *ProductHandler) Update(c *gin.Context) {
	var uri dto.IDParam
	if err := c.ShouldBindUri(&uri); err != nil {
		response.ValidationError(c, err)
		return
	}

	var in dto.UpdateProductRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}

	product, err := h.products.Update(c.Request.Context(), uri.ID, model.Product{
		Name: in.Name, Description: in.Description,
		Price: in.Price, Stock: in.Stock, Status: in.Status,
	})
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "produk diperbarui", product)
}

// Delete menangani DELETE /api/v1/products/:id (memerlukan peran admin).
func (h *ProductHandler) Delete(c *gin.Context) {
	var uri dto.IDParam
	if err := c.ShouldBindUri(&uri); err != nil {
		response.ValidationError(c, err)
		return
	}

	if err := h.products.Delete(c.Request.Context(), uri.ID); err != nil {
		response.RespondError(c, err)
		return
	}
	response.NoContent(c)
}

// UploadImage menangani POST /api/v1/products/:id/image (multipart/form-data).
// File divalidasi ekstensi + MIME + ukuran, lalu disimpan dengan nama acak
// (bukan nama asli) untuk mencegah path traversal & penimpaan file.
func (h *ProductHandler) UploadImage(c *gin.Context) {
	var uri dto.IDParam
	if err := c.ShouldBindUri(&uri); err != nil {
		response.ValidationError(c, err)
		return
	}

	// Batasi ukuran request SEBELUM membaca file (mencegah memori membengkak).
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, h.maxUpload)

	file, err := c.FormFile("image")
	if err != nil {
		if isTooLarge(err) {
			response.RespondError(c, fmt.Errorf("%w: maksimal %d byte", apperr.ErrTooLarge, h.maxUpload))
			return
		}
		response.Error(c, http.StatusBadRequest, `file gambar wajib dikirim dengan field "image"`)
		return
	}
	if err := validateUpload(file, h.maxUpload); err != nil {
		response.RespondError(c, err)
		return
	}

	safeName, err := h.saveFile(c, file)
	if err != nil {
		response.RespondError(c, err)
		return
	}

	imageURL := "/uploads/" + safeName
	if err := h.products.SetImage(c.Request.Context(), uri.ID, imageURL); err != nil {
		// Bila gagal menyimpan metadata, hapus file agar tidak jadi sampah.
		_ = os.Remove(filepath.Join(h.uploadDir, safeName))
		response.RespondError(c, err)
		return
	}
	response.OK(c, "gambar produk diunggah", gin.H{"image_url": imageURL})
}

/* ---------- helper upload ---------- */

// allowedExt & allowedMIME membatasi jenis file yang diterima.
var allowedExt = map[string]bool{".jpg": true, ".jpeg": true, ".png": true, ".webp": true}
var allowedMIME = map[string]bool{"image/jpeg": true, "image/png": true, "image/webp": true}

func validateUpload(file *multipart.FileHeader, max int64) error {
	if file.Size > max {
		return fmt.Errorf("%w: maksimal %d byte", apperr.ErrTooLarge, max)
	}
	ext := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedExt[ext] {
		return fmt.Errorf("%w: ekstensi %s tidak diizinkan", apperr.ErrUnsupported, ext)
	}
	// Periksa MIME sungguhan dari isi file, bukan hanya header Content-Type.
	f, err := file.Open()
	if err != nil {
		return fmt.Errorf("membuka file: %w", err)
	}
	defer f.Close()
	buf := make([]byte, 512)
	n, _ := io.ReadFull(f, buf)
	mime := http.DetectContentType(buf[:n])
	if !allowedMIME[mime] {
		return fmt.Errorf("%w: tipe %s tidak diizinkan", apperr.ErrUnsupported, mime)
	}
	return nil
}

// saveFile menyimpan file dengan nama acak (bukan nama asli klien).
func (h *ProductHandler) saveFile(c *gin.Context, file *multipart.FileHeader) (string, error) {
	if err := os.MkdirAll(h.uploadDir, 0o755); err != nil {
		return "", fmt.Errorf("membuat folder upload: %w", err)
	}

	name := randomName(strings.ToLower(filepath.Ext(file.Filename)))
	// filepath.Base menjaga agar nama tujuan tidak pernah berisi path.
	dst := filepath.Join(h.uploadDir, filepath.Base(name))
	if err := c.SaveUploadedFile(file, dst); err != nil {
		return "", fmt.Errorf("menyimpan file: %w", err)
	}
	return name, nil
}

func randomName(ext string) string {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		// Fallback bila crypto/rand gagal — tidak pernah terjadi biasanya.
		return fmt.Sprintf("upload-%d%s", os.Getpid(), ext)
	}
	return hex.EncodeToString(b) + ext
}

func isTooLarge(err error) bool {
	return strings.Contains(err.Error(), "request body too large")
}
