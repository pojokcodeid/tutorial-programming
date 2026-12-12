/*
============================================================

	Package service (auth) — logika bisnis autentikasi.
	Terletak di antara handler (HTTP) dan repository (database):
	- memvalidasi kredensial,
	- menerbitkan & memverifikasi JWT,
	- menerjemahkan error repository ke error berdomain (apperr).
	============================================================
*/
package service

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"time"

	"example.com/simplepos/internal/apperr"
	"example.com/simplepos/internal/model"
	"example.com/simplepos/internal/pkg"
	"example.com/simplepos/internal/repository"
)

// AuthService adalah kontrak layanan autentikasi.
type AuthService interface {
	// Login mengembalikan token JWT + profil user bila kredensial benar.
	Login(ctx context.Context, username, password string) (string, *model.User, error)
	// Profile membaca ulang profil dari database berdasarkan id pada klaim.
	Profile(ctx context.Context, userID uint) (*model.User, error)
}

type authService struct {
	users  repository.UserRepository
	secret []byte
	expiry time.Duration
}

// NewAuthService membuat AuthService dengan dependensi & konfigurasi JWT.
func NewAuthService(users repository.UserRepository, secret string, expiry time.Duration) AuthService {
	return &authService{
		users:  users,
		secret: []byte(secret),
		expiry: expiry,
	}
}

func (s *authService) Login(ctx context.Context, username, password string) (string, *model.User, error) {
	user, err := s.users.FindByUsername(ctx, strings.TrimSpace(username))
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			// Pesan sengaja sama dengan "password salah" supaya tidak
			// bocor apakah sebuah username terdaftar atau tidak
			// (anti user-enumeration).
			return "", nil, fmt.Errorf("%w: username atau password salah", apperr.ErrUnauthorized)
		}
		return "", nil, err
	}

	// Bandingkan password mentah dengan hash tersimpan (bcrypt).
	if !pkg.CheckPassword(user.PasswordHash, password) {
		return "", nil, fmt.Errorf("%w: username atau password salah", apperr.ErrUnauthorized)
	}

	token, err := pkg.SignToken(s.secret, s.expiry, user.ID, user.Username, user.Role)
	if err != nil {
		return "", nil, err
	}
	return token, user, nil
}

// Profile mengambil data terkini dari database. Id-nya datang dari
// klaim JWT yang SUDAH diverifikasi middleware; database hanya
// dipakai agar nama/peran yang ditampilkan tidak pernah usang
// (mis. admin baru saja mengganti nama kasir).
func (s *authService) Profile(ctx context.Context, userID uint) (*model.User, error) {
	user, err := s.users.FindByID(ctx, userID)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			// Token masih valid tapi akunnya sudah dihapus → paksa login ulang.
			return nil, fmt.Errorf("%w: akun tidak ditemukan atau sudah dihapus", apperr.ErrUnauthorized)
		}
		return nil, err
	}
	return user, nil
}
