/*
============================================================

	Package database — membuka koneksi ke MariaDB dan mengatur
	connection pool. Ping tidak dilakukan di sini: kesiapan
	database diurus config.WaitDB dengan retry (lihat main.go).
	============================================================
*/
package database

import (
	"database/sql"
	"fmt"
	"strings"
	"time"

	_ "github.com/go-sql-driver/mysql" // driver mendaftarkan diri ke database/sql
)

// Open menyiapkan pool koneksi ke MariaDB.
// Catatan: sql.Open TIDAK membuka koneksi sungguhan — ia hanya
// menyiapkan pool; koneksi baru dibuat saat query pertama berjalan.
func Open(dsn string) (*sql.DB, error) {
	dsn = withParseTime(dsn)
	dsn = withClientFoundRows(dsn)

	db, err := sql.Open("mysql", dsn)
	if err != nil {
		return nil, fmt.Errorf("gagal menyiapkan koneksi: %w", err)
	}

	// --- Connection pool ---
	// Batas ini menjaga agar beban kasir tidak membuka koneksi
	// tak terbatas ke MariaDB saat ramai.
	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(10)
	db.SetConnMaxLifetime(5 * time.Minute)
	return db, nil
}

// withParseTime memaksa opsi parseTime=true pada DSN bila belum ada.
// Tanpa opsi itu driver mengembalikan kolom TIMESTAMP sebagai []byte,
// sehingga setiap scan ke time.Time gagal — galat yang membingungkan
// bagi pemula, jadi lebih baik dicegah di pintu masuk.
func withParseTime(dsn string) string {
	if strings.Contains(dsn, "parseTime=") {
		return dsn
	}
	return appendQuery(dsn, "parseTime=true&loc=Local&charset=utf8mb4")
}

// withClientFoundRows memaksa opsi clientFoundRows=true pada DSN bila
// belum ada. Tanpa opsi itu MariaDB melaporkan RowsAffected sebagai
// JUMLAH BARIS YANG BERUBAH: bila UPDATE mengirim nilai persis sama
// dengan yang tersimpan, hasilnya 0 walau barisnya jelas ada — lalu
// affectedOrNotFound menerjemahkannya menjadi ErrNotFound dan
// pengguna melihat 404 "tidak ditemukan" hanya karena tidak ada yang
// berubah (mis. menyimpan form edit tanpa mengubah apa pun).
//
// Dengan clientFoundRows yang dihitung adalah baris yang COCOK dengan
// klausul WHERE, sehingga 0 benar-benar berarti barisnya tidak ada —
// inilah yang dikehendaki affectedOrNotFound, khususnya pada DELETE.
func withClientFoundRows(dsn string) string {
	if strings.Contains(dsn, "clientFoundRows=") {
		return dsn
	}
	return appendQuery(dsn, "clientFoundRows=true")
}

// appendQuery menambahkan pasangan query ke DSN. Pemisahnya
// disesuaikan: "?" bila DSN belum punya query string, "&" bila sudah
// — menulis "?" kedua membuat driver menolak DSN saat startup.
func appendQuery(dsn, query string) string {
	sep := "?"
	if strings.Contains(dsn, "?") {
		sep = "&"
	}
	return dsn + sep + query
}
