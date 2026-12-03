# Pelajaran 9 — Authentication JWT

> **Durasi:** ± 14 menit
> **Prasyarat:** Pelajaran 5–6 (middleware, context), Pelajaran 8 (error handling)

---

## Tujuan belajar

Setelah pelajaran ini kamu bisa:

- Membedakan **authentication** dan **authorization**.
- Membuat endpoint login dan menerbitkan **JWT**.
- Membaca token dari header `Authorization`.
- Memvalidasi signature dan masa berlaku token.
- Menyimpan user claims pada `gin.Context`.
- Hash password dengan benar (bukan enkripsi).
- Membuat endpoint `/profile` yang memerlukan login.

---

## Authentication vs authorization

| | **Authentication** | **Authorization** |
|---|---|---|
| Pertanyaan | "Siapa kamu?" | "Bolehkah kamu?" |
| Proses | Login + verifikasi token | Cek peran/izin |
| Contoh | Token JWT valid | Role `admin` boleh hapus produk |
| Gagal | `401 Unauthorized` | `403 Forbidden` |

Urutan: **authentication dulu, baru authorization** (dibahas di Pelajaran 10).

---

## Kenapa JWT?

Setelah login, server tidak ingin menyimpan sesi di database untuk tiap user. **JWT (JSON Web Token)** adalah token yang **ditandatangani server** dan berisi data user — client menyimpannya dan menyertakan di tiap request.

```text
JWT = header . payload . signature
      (alg)    (user_id,  (ditandatangani
                role,      dengan secret
                exp)       server)
```

Server cukup **memverifikasi signature** — tidak perlu query sesi. Itulah "stateless".

> ⚠️ JWT **bukan** enkripsi. Payload hanya di-encode (base64) — **siapa pun bisa membacanya**. Jangan simpan data sensitif di dalamnya. Yang dijaga adalah **kemurnian** (signature).

---

## Endpoint login

```go
func (h *AuthHandler) Login(c *gin.Context) {
	var in dto.LoginRequest
	if err := c.ShouldBindJSON(&in); err != nil {
		response.ValidationError(c, err)
		return
	}
	token, user, err := h.auth.Login(c.Request.Context(), in.Username, in.Password)
	if err != nil {
		response.RespondError(c, err) // 401 bila salah
		return
	}
	response.OK(c, "login berhasil", dto.AuthResponse{Token: token, User: user})
}
```

---

## Hash password — jangan pernah plaintext

```go
// Saat register: hash dengan bcrypt (otomatis menambah salt acak)
hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)

// Saat login: bandingkan hash tersimpan dengan password mentah
if bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)) != nil {
	return "", nil, apperr.ErrUnauthorized
}
```

| ❌ Salah | ✅ Benar |
|----------|---------|
| Menyimpan password mentah | Menyimpan **hash** bcrypt |
| Mengenkripsi (bisa dibalik) | Meng-hash (tidak bisa dibalik) |
| Password identik → hash identik | Salt acak → hash berbeda tiap user |

> 📌 **Hash ≠ enkripsi.** Enkripsi bisa dibalik (butuh kunci); hash hanya bisa diverifikasi. Itulah kenapa database bocor pun password tetap aman (asal di-hash benar).

---

## Membuat & memverifikasi token

```go
// Buat token (saat login)
claims := &Claims{
	UserID: user.ID,
	Role:   user.Role,
	RegisteredClaims: jwt.RegisteredClaims{
		Subject:   fmt.Sprintf("%d", user.ID),
		IssuedAt:  jwt.NewNumericDate(now),
		ExpiresAt: jwt.NewNumericDate(now.Add(s.jwtExpiry)),
	},
}
token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(secret)

// Verifikasi token (saat request datang)
parsed := &Claims{}
jwt.ParseWithClaims(raw, parsed, func(t *jwt.Token) (any, error) {
	// Pastikan algoritma benar-benar HMAC — tolak "none"/RSA palsu
	if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
		return nil, errors.New("alg tidak dikenal")
	}
	return secret, nil
}, jwt.WithValidMethods([]string{"HS256"}))
```

Pemeriksaan yang wajib: **signature**, **expiry**, dan **algoritma**.

---

## Middleware: baca token, simpan claims

```go
func Auth(v service.AuthService) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if !strings.HasPrefix(header, "Bearer ") {
			response.Error(c, 401, "token tidak diberikan")
			c.Abort()
			return
		}
		raw := strings.TrimSpace(strings.TrimPrefix(header, "Bearer "))

		claims, err := v.ParseToken(c.Request.Context(), raw)
		if err != nil {
			response.Error(c, 401, "token tidak valid atau kedaluwarsa")
			c.Abort()
			return
		}

		c.Set("claims", claims) // simpan untuk handler
		c.Next()
	}
}
```

Handler membaca klaim tanpa repot:

```go
func ClaimsFromContext(c *gin.Context) *service.Claims {
	claims, _ := c.Get("claims")
	cl, _ := claims.(*service.Claims)
	return cl
}
```

---

## Endpoint `/profile` yang terproteksi

```go
api := r.Group("/api/v1")
api.GET("/products", prodH.List)          // publik

authorized := api.Group("", middleware.Auth(authSvc))
authorized.GET("/profile", authH.Profile) // butuh token
```

```go
func (h *AuthHandler) Profile(c *gin.Context) {
	claims := middleware.ClaimsFromContext(c)
	if claims == nil {
		response.Error(c, 401, "belum login")
		return
	}
	response.OK(c, "ok", gin.H{"user_id": claims.UserID, "role": claims.Role})
}
```

---

## Lab

```bash
cd examples/gin-api
podman compose up --build -d api db seed

# 1) Login admin -> token
curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}' | python3 -m json.tool

TOKEN=$(curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"admin12345"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['data']['token'])")

# 2) /profile tanpa token -> 401
curl -si http://localhost:8080/api/v1/profile | head -1

# 3) /profile dengan token -> 200 + klaim
curl -s -H "Authorization: Bearer $TOKEN" http://localhost:8080/api/v1/profile

# 4) Token rusak -> 401
curl -si -H "Authorization: Bearer palsu" http://localhost:8080/api/v1/profile | head -1

# 5) Password salah -> 401 (pesan sama dgn username tak dikenal)
curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"admin","password":"salah"}'
curl -s -X POST http://localhost:8080/api/v1/auth/login -H "Content-Type: application/json" -d '{"username":"tidakada","password":"salah"}'
```

**Ekspektasi:** langkah 4 `401`; langkah 5 **pesan identik** untuk kedua kasus (anti user-enumeration).

---

## Kesalahan umum

- Menyimpan password plaintext atau meng-encrypt (bukan hash).
- Lupa cek `exp` → token lama tetap diterima selamanya.
- Mempercayai `alg` dari header tanpa diverifikasi → serangan "alg: none".
- Menaruh data sensitif di payload JWT (terbuka siapa pun).
- Mengirim pesan berbeda untuk "username tak ada" vs "password salah" → membocorkan keberadaan akun.

---

## Rangkuman

- **Authentication** = siapa kamu (`401`); **authorization** = bolehkah (`403`).
- JWT berisi klaim + ditandatangani; server cukup verifikasi (stateless).
- Wajib cek **signature, expiry, dan algoritma**.
- Simpan claims di context lewat `c.Set`, ambil dengan type assertion.
- Password **di-hash bcrypt** (salt acak), bukan disimpan/dienkripsi.
- Pesan login gagal disamakan untuk mencegah user-enumeration.

---

## Latihan

1. Jelaskan perbedaan authentication dan authorization dengan analogi.
2. Kenapa JWT tidak perlu disimpan di database?
3. Apa beda hash dan enkripsi? Kenapa password harus di-hash?
4. Sebutkan 3 hal yang harus diverifikasi saat parse JWT.
5. Kenapa pesan error login username-tak-ada dan password-salah harus sama?

---

## Istilah baru

| Istilah | Arti singkat |
|---------|--------------|
| **JWT** | Token JSON bertanda tangan untuk sesi stateless. |
| **Claims** | Data di dalam payload JWT. |
| **Hash password** | Mengubah password jadi sidik jari tak terbalik. |
| **Bcrypt** | Algoritma hash password lambat + salt. |
| **Bearer token** | Token yang dibawa pemegangnya di header. |
| **User-enumeration** | Kebocoran info apakah username terdaftar. |

**Lanjut ke [Pelajaran 10 — Authorization & RBAC →](10-authorization-rbac.md)**
