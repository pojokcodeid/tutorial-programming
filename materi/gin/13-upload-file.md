# Pelajaran 13 — Upload File & Multipart

> **Durasi:** ± 13 menit
> **Prasyarat:** Pelajaran 3 (binding), Pelajaran 4 (validasi)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menerima file dengan `FormFile()` dan `MultipartForm`.
- **Membatasi ukuran** upload.
- Memvalidasi **ekstensi dan MIME type**.
- Menyimpan file dengan **nama aman**.
- Menangani file yang gagal disimpan.
- Menyajikan/mengunduh file dengan aman.
- Menghindari **path traversal**.

---

## Anatomi multipart request

```text
POST /api/v1/admin/products/1/image
Content-Type: multipart/form-data; boundary=----XYZ

------XYZ
Content-Disposition: form-data; name="image"; filename="foto.jpg"
Content-Type: image/jpeg

<isi file binary>
------XYZ--
```

Field biasa (teks) dan file hidup dalam **envelope yang sama**.

---

## Menerima file

```go
func (h *ProductHandler) UploadImage(c *gin.Context) {
	// 1) Batasi ukuran body SEBELUM membaca (anti memori membengkak)
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, h.maxUpload)

	// 2) Ambil file dari field "image"
	file, err := c.FormFile("image")
	if err != nil {
		response.Error(c, 400, `file wajib dikirim dengan field "image"`)
		return
	}

	// 3) Validasi
	if err := validateUpload(file, h.maxUpload); err != nil {
		response.RespondError(c, err)
		return
	}

	// 4) Simpan dengan nama aman
	name, err := h.saveFile(c, file)
	if err != nil {
		response.RespondError(c, err)
		return
	}
	response.OK(c, "unggah berhasil", gin.H{"image_url": "/uploads/" + name})
}
```

| Fungsi | Fungsi |
|--------|--------|
| `c.FormFile(name)` | Mengambil `*multipart.FileHeader` |
| `c.Request.MultipartForm` | Mengakses semua field sekaligus |
| `file.Filename` | Nama asli dari klien (**tidak aman dipakai langsung**) |
| `file.Size` | Ukuran file |
| `file.Open()` | Membaca isi file |

---

## Membatasi ukuran

Dua lapis pertahanan:

```go
// 1) Batasi body request (cegah memori membengkak)
c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, 2<<20) // 2 MB

// 2) Periksa juga ukuran file
if file.Size > max {
	return apperr.ErrTooLarge // -> 413
}
```

Bila melebihi, `MaxBytesReader` membuat pembacaan gagal → balas `413 Payload Too Large`.

> 💡 Di balik aplikasi, Nginx juga punya `client_max_body_size` (defense in depth) — lihat Pelajaran 16.

---

## Validasi ekstensi & MIME

```go
var allowedExt  = map[string]bool{".jpg": true, ".jpeg": true, ".png": true, ".webp": true}
var allowedMIME = map[string]bool{"image/jpeg": true, "image/png": true, "image/webp": true}

func validateUpload(file *multipart.FileHeader, max int64) error {
	if file.Size > max { return apperr.ErrTooLarge }

	ext := strings.ToLower(filepath.Ext(file.Filename))
	if !allowedExt[ext] {
		return fmt.Errorf("%w: ekstensi %s tidak diizinkan", apperr.ErrUnsupported, ext)
	}

	// Deteksi MIME dari ISI file, bukan header yang bisa dipalsukan
	f, _ := file.Open()
	defer f.Close()
	buf := make([]byte, 512)
	n, _ := io.ReadFull(f, buf)
	mime := http.DetectContentType(buf[:n])
	if !allowedMIME[mime] {
		return fmt.Errorf("%w: tipe %s tidak diizinkan", apperr.ErrUnsupported, mime)
	}
	return nil
}
```

> ⚠️ Header `Content-Type` bisa dipalsukan klien. **Deteksi dari isi file** (`http.DetectContentType`) jauh lebih bisa dipercaya.

---

## Nama file aman & anti path traversal

**Jangan pernah** memakai `file.Filename` mentah — bisa berisi `../../etc/passwd`:

```go
func (h *ProductHandler) saveFile(c *gin.Context, file *multipart.FileHeader) (string, error) {
	if err := os.MkdirAll(h.uploadDir, 0o755); err != nil { return "", err }

	// Nama acak + ekstensi yang sudah divalidasi
	name := randomName(strings.ToLower(filepath.Ext(file.Filename))) // 32 hex + .png

	// filepath.Base membuang semua path -> tujuan selalu di dalam uploadDir
	dst := filepath.Join(h.uploadDir, filepath.Base(name))
	if err := c.SaveUploadedFile(file, dst); err != nil { return "", err }
	return name, nil
}
```

| Teknik | Fungsi |
|--------|--------|
| Nama acak (`crypto/rand`) | Tak bisa ditebak, tak menimpa file lain |
| `filepath.Base` | Memotong `../` dari nama |
| `filepath.Join(uploadDir, ...)` | Menjaga tujuan tetap di dalam folder |
| Validasi ekstensi | Menolak `.php`, `.sh`, dll. |

---

## Menyimpan metadata & menangani kegagalan

Simpan path gambar ke database **setelah** file benar-benar tersimpan; bila gagal, **bersihkan file**:

```go
imageURL := "/uploads/" + safeName
if err := h.products.SetImage(c.Request.Context(), id, imageURL); err != nil {
	_ = os.Remove(filepath.Join(h.uploadDir, safeName)) // buang sampah
	response.RespondError(c, err)
	return
}
```

---

## Download & static serving

```go
// Static: semua isi folder uploads/ dapat diakses publik
r.Static("/uploads", cfg.UploadDir)
```

```bash
curl -O http://localhost:8080/uploads/abc123.png
```

Bila file harus terproteksi, jangan pakai `Static` — buat handler yang memeriksa izin lalu `c.File(path)`.

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d db api seed

ADMIN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# Siapkan PNG 1x1 yang valid
printf '\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82' > /tmp/foto.png

# 1) Upload valid -> 200 + nama acak
curl -s -X POST http://localhost:8080/api/v1/admin/products/1/image \
  -H "Authorization: Bearer $ADMIN" -F "image=@/tmp/foto.png"

# 2) Tipe salah (teks) -> 415
echo "bukan gambar" > /tmp/salah.txt
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8080/api/v1/admin/products/1/image \
  -H "Authorization: Bearer $ADMIN" -F "image=@/tmp/salah.txt"

# 3) Unduh gambar
curl -s http://localhost:8080/api/v1/products/1 | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['image_url'])"
curl -s -o /dev/null -w "download=%{http_code}\n" http://localhost:8080/uploads/<nama-dari-langkah-1>

# 4) Uji path traversal (harus DITOLAK)
curl -s -o /dev/null -w "traversal=%{http_code}\n" "http://localhost:8080/uploads/../../etc/passwd"
```

**Ekspektasi:** upload valid `200` + nama acak; tipe salah `415`; traversal tidak mengembalikan isi sistem.

---

## Kesalahan umum

- Memakai `file.Filename` mentah sebagai nama file → path traversal & penimpaan.
- Hanya cek ekstensi tanpa isi file → `.png` berisi skrip.
- Tanpa batas ukuran → memori/disk habis.
- Lupa membersihkan file saat penyimpanan metadata gagal.
- Menyajikan folder upload tanpa pertimbangan izin.

---

## Rangkuman

- `c.FormFile(name)` mengambil file; validasi **ukuran + ekstensi + MIME isi**.
- `http.MaxBytesReader` membatasi body **sebelum** dibaca → `413`.
- `http.DetectContentType` membaca tipe **dari isi file**.
- Nama file **acak** + `filepath.Base` + `filepath.Join` mencegah path traversal.
- Simpan metadata setelah file tersimpan; hapus file bila metadata gagal.
- `r.Static` menyajikan folder — perhatikan soal izin akses.

---

## Latihan

1. Kenapa `file.Filename` tidak aman langsung dipakai?
2. Bedakan validasi ekstensi dan validasi MIME — kenapa keduanya perlu?
3. Apa fungsi `http.MaxBytesReader`?
4. Jelaskan path traversal dan bagaimana `filepath.Base` mencegahnya.
5. Urutkan langkah aman: validasi → simpan → metadata. Kenapa begitu?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **Multipart** | Format request berisi teks + file. |
| **MIME type** | Label tipe konten (`image/png`). |
| **Path traversal** | Upaya menembus folder lewat `../`. |
| **MaxBytesReader** | Pembaca body berbatas ukuran. |

**Lanjut ke [Pelajaran 14 — Testing Gin →](14-testing-gin.md)**
