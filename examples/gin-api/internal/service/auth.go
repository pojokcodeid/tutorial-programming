/*
============================================================

	Package service — logika bisnis authentication/authorization.
	- Register: validasi input + hash password (bcrypt)
	- Login: verifikasi password + terbitkan JWT
	- ParseToken: verifikasi & baca isi JWT
	============================================================
*/
package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"

	"example.com/gin-api/internal/apperr"
	"example.com/gin-api/internal/model"
	"example.com/gin-api/internal/repository"
)

// Claims adalah data di dalam JWT (identitas user + peran) ditambah
// registered claims bawaan library.
type Claims struct {
	UserID int64  `json:"user_id"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

// AuthService adalah kontrak layanan autentikasi.
type AuthService interface {
	Register(ctx context.Context, username, email, password string) (*model.User, error)
	Login(ctx context.Context, username, password string) (string, *model.User, error)
	ParseToken(ctx context.Context, raw string) (*Claims, error)
}

type authService struct {
	users     repository.UserRepository
	jwtSecret []byte
	jwtExpiry time.Duration
}

// NewAuthService membuat AuthService dengan dependensi & konfigurasi JWT.
func NewAuthService(users repository.UserRepository, jwtSecret string, jwtExpiry time.Duration) AuthService {
	return &authService{
		users:     users,
		jwtSecret: []byte(jwtSecret),
		jwtExpiry: jwtExpiry,
	}
}

func (s *authService) Register(ctx context.Context, username, email, password string) (*model.User, error) {
	username = strings.TrimSpace(username)
	email = strings.TrimSpace(email)

	// Hash password: bcrypt otomatis menambahkan salt acak.
	// Password TIDAK PERNAH disimpan atau dikirim dalam bentuk plaintext.
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, fmt.Errorf("hash password: %w", err)
	}

	user := &model.User{
		Username:     username,
		Email:        email,
		PasswordHash: string(hash),
		Role:         model.RoleUser, // default peran: user
	}
	if err := s.users.Create(ctx, user); err != nil {
		if errors.Is(err, repository.ErrDuplicate) {
			return nil, fmt.Errorf("%w: username atau email sudah dipakai", apperr.ErrConflict)
		}
		return nil, err
	}
	return user, nil
}

func (s *authService) Login(ctx context.Context, username, password string) (string, *model.User, error) {
	user, err := s.users.FindByUsername(ctx, strings.TrimSpace(username))
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			// Pesan sengaja sama dengan password salah → tidak bocorkan
			// apakah username ada atau tidak (anti user-enumeration).
			return "", nil, apperr.ErrUnauthorized
		}
		return "", nil, err
	}

	// Bandingkan hash tersimpan dengan password mentah.
	if bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)) != nil {
		return "", nil, apperr.ErrUnauthorized
	}

	token, err := s.generateToken(user)
	if err != nil {
		return "", nil, err
	}
	return token, user, nil
}

// generateToken menandatangani JWT berisi identitas & peran user.
func (s *authService) generateToken(u *model.User) (string, error) {
	now := time.Now()
	claims := &Claims{
		UserID: u.ID,
		Role:   u.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   fmt.Sprintf("%d", u.ID),
			IssuedAt:  jwt.NewNumericDate(now),
			ExpiresAt: jwt.NewNumericDate(now.Add(s.jwtExpiry)),
		},
	}
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(s.jwtSecret)
}

// ParseToken memverifikasi tanda tangan & masa berlaku token, lalu
// mengembalikan klaim yang sudah dipercaya.
func (s *authService) ParseToken(_ context.Context, raw string) (*Claims, error) {
	claims := &Claims{}
	token, err := jwt.ParseWithClaims(raw, claims, func(t *jwt.Token) (any, error) {
		// Pastikan algoritma benar-benar HMAC (bukan "none" / RSA palsu).
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("metode tanda tangan tak dikenal: %v", t.Header["alg"])
		}
		return s.jwtSecret, nil
	}, jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}))
	if err != nil || !token.Valid {
		return nil, apperr.ErrUnauthorized
	}
	return claims, nil
}
