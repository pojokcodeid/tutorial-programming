/*
============================================================

	Package model — entitas domain yang berpadanan dengan tabel
	database. Struct ini juga menjadi response JSON untuk endpoint
	tertentu; field sensitif diberi tag `json:"-"` agar tidak
	pernah ikut terkirim ke client.
	============================================================
*/
package model

import "time"

// Peran user untuk role-based access control (RBAC).
const (
	RoleAdmin = "admin"
	RoleUser  = "user"
)

// User merepresentasikan baris pada tabel `users`.
type User struct {
	ID           int64     `json:"id"`
	Username     string    `json:"username"`
	Email        string    `json:"email"`
	PasswordHash string    `json:"-"` // TIDAK PERNAH ikut serialisasi ke JSON
	Role         string    `json:"role"`
	CreatedAt    time.Time `json:"created_at"`
}
