/*
============================================================

	Package apperr — error sentinel tingkat aplikasi.
	Error di sini menjadi kontrak antara service dan handler:
	handler memetakan tiap sentinel ke HTTP status code yang tepat
	melalui package response, sehingga seluruh API punya pola
	error yang konsisten.
	============================================================
*/
package apperr

import "errors"

// Sentinel error — dipakai dengan errors.Is() di seluruh lapisan.
var (
	ErrValidation   = errors.New("validasi gagal")
	ErrUnauthorized = errors.New("username atau password salah")
	ErrForbidden    = errors.New("akses ditolak")
	ErrNotFound     = errors.New("data tidak ditemukan")
	ErrConflict     = errors.New("data sudah ada")
	ErrTooLarge     = errors.New("ukuran file terlalu besar")
	ErrUnsupported  = errors.New("tipe file tidak didukung")
)
