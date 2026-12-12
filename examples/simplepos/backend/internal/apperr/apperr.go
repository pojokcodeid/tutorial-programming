/*
============================================================

	Package apperr — galat berdomain.

	Sentinel di bawah adalah "bahasa" yang dipakai antar lapisan:
	service tidak perlu tahu soal HTTP, cukup mengembalikan
	apperr.ErrNotFound (atau membungkusnya dengan pesan konteks
	lewat fmt.Errorf("%w: ...", apperr.ErrNotFound)).

	Pemetaan ke kode status HTTP hanya terjadi SATU KALI di sini
	(melalui Status/Message), sehingga seluruh API konsisten:
	404 untuk tidak ada, 422 untuk melanggar aturan validasi,
	409 untuk bentrok data unik, 401 belum login, 403 peran kurang,
	dan 500 untuk galat tak terduga (detail tidak pernah bocor).
	============================================================
*/
package apperr

import (
	"errors"
	"net/http"
)

// Sentinel galat berdomain.
var (
	ErrNotFound     = errors.New("data tidak ditemukan")
	ErrValidation   = errors.New("data tidak memenuhi aturan validasi")
	ErrConflict     = errors.New("data sudah ada")
	ErrUnauthorized = errors.New("autentikasi gagal")
	ErrForbidden    = errors.New("akses ditolak")
	ErrInternal     = errors.New("terjadi kesalahan pada server")
)

// Status memetakan error (termasuk yang membungkus sentinel lewat %w)
// ke kode status HTTP yang benar. Ini satu-satunya tempat pemetaan
// terjadi — jangan sebar switch serupa di banyak handler.
func Status(err error) int {
	switch {
	case errors.Is(err, ErrNotFound):
		return http.StatusNotFound
	case errors.Is(err, ErrValidation):
		return http.StatusUnprocessableEntity
	case errors.Is(err, ErrConflict):
		return http.StatusConflict
	case errors.Is(err, ErrUnauthorized):
		return http.StatusUnauthorized
	case errors.Is(err, ErrForbidden):
		return http.StatusForbidden
	default:
		return http.StatusInternalServerError
	}
}

// Message mengambil pesan yang aman ditampilkan ke klien.
// Galat internal (500) sengaja diganti pesan generik: err.Error()
// bisa memuat nama tabel, query, atau alamat — tidak boleh bocor.
func Message(err error) string {
	if Status(err) == http.StatusInternalServerError {
		return ErrInternal.Error()
	}
	return err.Error()
}
