/*
============================================================

	Package pkg (password) — hash & verifikasi bcrypt.
	Password TIDAK PERNAH disimpan plaintext: yang masuk database
	adalah hash dengan salt acak, sehingga kebocoran tabel users
	tidak langsung membuka semua akun.
	============================================================
*/
package pkg

import "golang.org/x/crypto/bcrypt"

// HashPassword mengubah password mentah menjadi hash bcrypt.
// bcrypt.DefaultCost (10) adalah trade-off umum: cukup lambat untuk
// memperlambat brute force, cukup cepat untuk login interaktif.
func HashPassword(password string) (string, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hash), nil
}

// CheckPassword membandingkan password mentah dengan hash tersimpan.
// Mengembalikan false bila keduanya tidak cocok (tanpa pesan
// spesifik agar tidak membocorkan penyebab kegagalan).
func CheckPassword(hash, password string) bool {
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
}
