/*
============================================================

	Package repository — utilitas bersama untuk membaca error driver
	MySQL (go-sql-driver) tanpa mengulang type-assertion di banyak file.
	============================================================
*/
package repository

import (
	"errors"

	"github.com/go-sql-driver/mysql"
)

// isDuplicate memeriksa apakah error adalah pelanggaran unique
// constraint MySQL (kode 1062 = duplicate entry).
func isDuplicate(err error) bool {
	var me *mysql.MySQLError
	if errors.As(err, &me) {
		return me.Number == 1062
	}
	return false
}
