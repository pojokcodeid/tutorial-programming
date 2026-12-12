/*
============================================================

	Package repository (user) — akses data User ke MariaDB.
	Semua query memakai placeholder `?` (prepared statement)
	sehingga bebas SQL injection, dan menerima context agar
	bisa dibatasi waktu.
	============================================================
*/
package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	"example.com/simplepos/internal/model"
)

// UserRepository adalah kontrak akses data user.
type UserRepository interface {
	FindByID(ctx context.Context, id uint) (*model.User, error)
	FindByUsername(ctx context.Context, username string) (*model.User, error)
}

type mysqlUserRepository struct {
	db *sql.DB
}

// NewUserRepository membuat UserRepository siap pakai.
func NewUserRepository(db *sql.DB) UserRepository {
	return &mysqlUserRepository{db: db}
}

const userSelect = `SELECT id, name, username, password_hash, role, created_at FROM users`

func (r *mysqlUserRepository) FindByID(ctx context.Context, id uint) (*model.User, error) {
	row := r.db.QueryRowContext(ctx, userSelect+` WHERE id = ?`, id)
	return scanUser(row)
}

func (r *mysqlUserRepository) FindByUsername(ctx context.Context, username string) (*model.User, error) {
	row := r.db.QueryRowContext(ctx, userSelect+` WHERE username = ?`, username)
	return scanUser(row)
}

func scanUser(row *sql.Row) (*model.User, error) {
	var u model.User
	err := row.Scan(&u.ID, &u.Name, &u.Username, &u.PasswordHash, &u.Role, &u.CreatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("scan user: %w", err)
	}
	return &u, nil
}
