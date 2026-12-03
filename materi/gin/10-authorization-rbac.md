# Pelajaran 10 — Authorization & RBAC

> **Durasi:** ± 12 menit
> **Prasyarat:** Pelajaran 9 (JWT, claims di context)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Menjelaskan **role-based access control (RBAC)**.
- Membuat middleware yang membatasi berdasarkan peran.
- Melindungi group `/admin` khusus role admin.
- Membedakan `401` (belum login) dan `403` (tak berizin).
- Menjelaskan refresh token secara konseptual.

---

## RBAC: Role-Based Access Control

Alih-alih menulis izin per user, tentukan **peran (role)** lalu izinkan peran tertentu:

```text
role "user"  → boleh: baca produk, lihat profil
role "admin" → boleh: semua itu + buat/ubah/hapus produk, upload gambar
```

| Konsep | Arti |
|--------|------|
| **Role** | Label peran (`admin`, `user`) |
| **Permission** | Aksi yang diizinkan per role |
| **Assignment** | User diberi satu role |

Saat izin berubah, cukup ubah aturan role — tidak perlu menyentuh tiap user.

---

## Middleware RequireRole

Dipasang **setelah** `Auth` (klaim sudah tersedia):

```go
func RequireRole(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		claims := ClaimsFromContext(c)
		if claims == nil {
			response.Error(c, 401, "belum login") // belum autentikasi
			c.Abort()
			return
		}
		for _, r := range roles {
			if claims.Role == r {
				c.Next() // peran cocok -> lanjut
				return
			}
		}
		response.Error(c, 403, "akses ditolak: peran tidak mencukupi") // autentikasi OK, izin kurang
		c.Abort()
	}
}
```

---

## 401 vs 403 — jangan tertukar

| Situasi | Code | Alasan |
|---------|------|--------|
| Tidak ada / token rusak | `401` | Server **tidak tahu** siapa kamu |
| Token valid, role `user`, minta aksi admin | `403` | Server **tahu** kamu, tapi izin kurang |

> 📌 Mengembalikan `401` untuk kasus "sudah login tapi tak berizin" membuat client salah tangkap (mengira token expired lalu logout percuma).

---

## Melindungi group `/admin`

```go
api := r.Group("/api/v1")

// Publik
api.GET("/products", prodH.List)

// Butuh login
authorized := api.Group("", middleware.Auth(authSvc))
authorized.GET("/profile", authH.Profile)

// Login + role admin
admin := authorized.Group("/admin", middleware.RequireRole("admin"))
admin.POST("/products", prodH.Create)
admin.PUT("/products/:id", prodH.Update)
admin.DELETE("/products/:id", prodH.Delete)
admin.POST("/products/:id/image", prodH.UploadImage)
```

Urutan middleware pada route admin:

```text
RequestID → Logging → CORS → Auth (cek token) → RequireRole (cek peran) → Handler
                              ▲ gagal: 401            ▲ gagal: 403
```

Route publik (`GET /products`) **tidak** melewati `Auth`/`RequireRole` — tetap terbuka.

---

## Refresh token (konsep)

JWT pendek (mis. 60 menit) agar risiko token bocor terbatas. Untuk kelancaran, ada dua token:

| Token | Umur | Fungsi |
|-------|------|--------|
| **Access token** | Pendek (menit) | Akses API |
| **Refresh token** | Panjang (hari) | Menukar access token baru |

```text
Client ──login──▶ { access, refresh }
Client ──access kedaluwarsa──▶ POST /auth/refresh (refresh token)──▶ access baru
Client ──refresh kedaluwarsa──▶ login ulang
```

Sample project ini memakai satu token (cukup untuk belajar). Untuk produksi, tambahkan endpoint refresh + penyimpanan refresh token (di-hash) beserta mekanisme revoke.

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d api db seed

ADMIN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# 1) Register user biasa lalu login
curl -s -X POST http://localhost:8080/api/v1/auth/register -H "Content-Type: application/json" -d '{"username":"budi","email":"budi@mail.com","password":"rahasia123"}' > /dev/null
USER=$(curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"budi","password":"rahasia123"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# 2) User biasa membuat produk -> 403 (sudah login, tapi tak berizin)
curl -si -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $USER" -H "Content-Type: application/json" \
  -d '{"name":"X","price":1,"stock":1,"status":"active"}' | head -1

# 3) Tanpa token -> 401
curl -si -X POST http://localhost:8080/api/v1/admin/products | head -1

# 4) Admin membuat produk -> 201
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $ADMIN" -H "Content-Type: application/json" \
  -d '{"name":"Laptop","price":10000000,"stock":1,"status":"active"}'
```

**Ekspektasi:** `403` untuk user biasa, `401` tanpa token, `201` untuk admin — membuktikan tiga jalur berbeda.

---

## Kesalahan umum

- Mengembalikan `401` untuk kasus role kurang → client salah logout.
- Memasang `RequireRole` sebelum `Auth` → claims masih kosong, semua ditolak `401`.
- Izin ditulis per endpoint tanpa pola → mudah terlewat saat menambah route baru.
- Menyimpan role di cookie client tanpa verifikasi server → bisa dipalsukan.

---

## Rangkuman

- **RBAC** = izin berdasarkan peran, bukan per user.
- `RequireRole` dipasang **setelah** `Auth`.
- `401` = belum autentikasi; `403` = sudah autentikasi tapi tak berizin.
- Route publik tidak perlu Auth; route admin memakai `Auth + RequireRole`.
- **Refresh token** memperpanjang sesi tanpa memperpanjang risiko access token.

---

## Latihan

1. Bedakan `401` dan `403` dengan satu contoh nyata.
2. Kenapa `RequireRole` harus setelah `Auth`?
3. Tulis route `DELETE /admin/users/:id` yang hanya boleh `admin`.
4. Apa keuntungan access token pendek + refresh token panjang?
5. Bagaimana RBAC mempermudah penambahan role baru (mis. `editor`)?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **RBAC** | Kontrol akses berbasis peran. |
| **Role** | Label peran user (admin/user). |
| **Permission** | Aksi yang diizinkan. |
| **Access token** | JWT pendek untuk akses API. |
| **Refresh token** | Token panjang untuk menukar access token. |

**Lanjut ke [Pelajaran 11 — Database & Repository →](11-database-dan-repository.md)**
