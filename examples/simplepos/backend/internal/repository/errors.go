/*
============================================================

	Package repository (errors) — sentinel & penerjemah error
	driver MySQL untuk seluruh file repository.

	Penting: pemetaan error ada di lapisan INI karena hanya
	repository yang tahu detail driver database; service cukup
	menerima sentinel yang sudah bersih.
	============================================================
*/
package repository

import (
	"database/sql"
	"errors"

	"github.com/go-sql-driver/mysql"
)

// Sentinel di lapisan repository — service menerjemahkannya
// menjadi apperr (galat berdomain) untuk respons HTTP.
var (
	ErrNotFound  = errors.New("data tidak ditemukan")
	ErrDuplicate = errors.New("data sudah ada")
	// ErrReference dipakai saat foreign key menunjuk baris yang
	// tidak ada (MySQL 1452) — mis. kategori id 999 saat insert produk.
	ErrReference = errors.New("data rujukan tidak ditemukan")
)

// isDuplicate memeriksa pelanggaran unique constraint (MySQL 1062).
// Dipakai untuk barcode, nama kategori, username, dan nomor invoice
// yang dijamin UNIQUE oleh skema — bukan oleh logika aplikasi.
func isDuplicate(err error) bool {
	var me *mysql.MySQLError
	return errors.As(err, &me) && me.Number == 1062
}

// isForeignKey memeriksa pelanggaran foreign key (MySQL 1452).
func isForeignKey(err error) bool {
	var me *mysql.MySQLError
	return errors.As(err, &me) && me.Number == 1452
}

// affectedOrNotFound mengubah hasil UPDATE/DELETE menjadi ErrNotFound
// saat tidak ada baris tersentuh — cara singkat mendeteksi id yang
// tidak ada tanpa query SELECT tambahan.
func affectedOrNotFound(res sql.Result) error {
	affected, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if affected == 0 {
		return ErrNotFound
	}
	return nil
}
