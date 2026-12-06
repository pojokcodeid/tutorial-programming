//! Modul kategori produk (CRUD).

use crate::error::{AppError, AppResult};
use crate::middleware::auth::{AdminUser, AuthUser};
use crate::pagination::{sanitize_order, sanitize_sort, ListQuery, Pagination};
use crate::response;
use crate::state::AppState;
use axum::extract::{Path, Query, State};
use axum::http::{header, StatusCode};
use axum::response::IntoResponse;
use axum::Json;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct CategoryView {
    pub id: u64,
    pub name: String,
    pub product_count: i64,
    pub created_at: String,
}

#[derive(Debug, sqlx::FromRow)]
struct CategoryRow {
    id: u64,
    name: String,
    created_at: chrono::NaiveDateTime,
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct CategoryRequest {
    pub name: String,
}

fn validate(req: &CategoryRequest) -> AppResult<()> {
    let name = req.name.trim();
    if name.is_empty() {
        return Err(AppError::Validation(HashMap::from([(
            "name".to_string(),
            vec!["Nama kategori wajib diisi".to_string()],
        )])));
    }
    if name.len() > 100 {
        return Err(AppError::Validation(HashMap::from([(
            "name".to_string(),
            vec!["Nama kategori maksimal 100 karakter".to_string()],
        )])));
    }
    Ok(())
}

const COLUMNS: &[&str] = &["id", "name", "created_at"];

pub async fn list(
    State(state): State<AppState>,
    _user: AuthUser,
    Query(query): Query<ListQuery>,
) -> AppResult<impl IntoResponse> {
    let p: Pagination = query.pagination;
    let sort = sanitize_sort(query.sort.as_deref(), COLUMNS, "name");
    let order = sanitize_order(query.order.as_deref());
    let search = query.q.clone().unwrap_or_default();

    let rows = sqlx::query_as::<_, CategoryRow>(&format!(
        "SELECT c.id, c.name, c.created_at FROM categories c
         WHERE c.name LIKE ?
         ORDER BY c.{sort} {order} LIMIT ? OFFSET ?"
    ))
    .bind(format!("%{search}%"))
    .bind(p.per_page())
    .bind(p.offset())
    .fetch_all(&state.pool)
    .await?;

    // COUNT(*) di MariaDB = BIGINT (signed) → decode i64, baru di-cast.
    let total: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM categories WHERE name LIKE ?")
        .bind(format!("%{search}%"))
        .fetch_one(&state.pool)
        .await?;

    // Satu query tambahan untuk menghitung produk per kategori (bukan N+1):
    // semua kategori di halaman ini dihitung sekaligus.
    let counts: Vec<(u64, i64)> =
        sqlx::query_as("SELECT category_id, COUNT(*) FROM products GROUP BY category_id")
            .fetch_all(&state.pool)
            .await?;

    let data: Vec<CategoryView> = rows
        .into_iter()
        .map(|r| {
            let product_count = counts
                .iter()
                .find(|(id, _)| *id == r.id)
                .map(|(_, c)| *c)
                .unwrap_or(0);
            CategoryView {
                id: r.id,
                name: r.name,
                product_count,
                created_at: r.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
            }
        })
        .collect();

    Ok(response::list(
        "Daftar kategori",
        data,
        p.page(),
        p.per_page(),
        total as u64,
    ))
}

pub async fn detail(
    State(state): State<AppState>,
    _user: AuthUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    let row = sqlx::query_as::<_, CategoryRow>(
        "SELECT id, name, created_at FROM categories WHERE id = ?",
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::NotFound("Kategori".into()))?;

    let product_count: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM products WHERE category_id = ?")
            .bind(id)
            .fetch_one(&state.pool)
            .await?;

    Ok(response::ok(
        "Kategori ditemukan",
        CategoryView {
            id: row.id,
            name: row.name,
            product_count,
            created_at: row.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
        },
    ))
}

pub async fn create(
    State(state): State<AppState>,
    _admin: AdminUser,
    Json(req): Json<CategoryRequest>,
) -> AppResult<impl IntoResponse> {
    validate(&req)?;

    let id = sqlx::query("INSERT INTO categories (name) VALUES (?)")
        .bind(req.name.trim())
        .execute(&state.pool)
        .await?
        .last_insert_id();

    let row = sqlx::query_as::<_, CategoryRow>(
        "SELECT id, name, created_at FROM categories WHERE id = ?",
    )
    .bind(id)
    .fetch_one(&state.pool)
    .await?;

    tracing::info!(category_id = id, "kategori dibuat");
    Ok((
        StatusCode::CREATED,
        [(header::LOCATION, format!("/api/categories/{id}"))],
        response::created(
            "Kategori dibuat",
            CategoryView {
                id: row.id,
                name: row.name,
                product_count: 0,
                created_at: row.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
            },
        ),
    ))
}

pub async fn update(
    State(state): State<AppState>,
    _admin: AdminUser,
    Path(id): Path<u64>,
    Json(req): Json<CategoryRequest>,
) -> AppResult<impl IntoResponse> {
    validate(&req)?;

    let affected = sqlx::query("UPDATE categories SET name = ? WHERE id = ?")
        .bind(req.name.trim())
        .bind(id)
        .execute(&state.pool)
        .await?
        .rows_affected();

    if affected == 0 {
        return Err(AppError::NotFound("Kategori".into()));
    }

    let row = sqlx::query_as::<_, CategoryRow>(
        "SELECT id, name, created_at FROM categories WHERE id = ?",
    )
    .bind(id)
    .fetch_one(&state.pool)
    .await?;

    Ok(response::ok(
        "Kategori diperbarui",
        CategoryView {
            id: row.id,
            name: row.name,
            product_count: 0,
            created_at: row.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
        },
    ))
}

pub async fn delete(
    State(state): State<AppState>,
    _admin: AdminUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    // FK products.category_id akan menolak penghapusan bila masih ada produk.
    let used: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM products WHERE category_id = ?")
        .bind(id)
        .fetch_one(&state.pool)
        .await?;
    if used > 0 {
        return Err(AppError::Conflict(format!(
            "Kategori masih dipakai {used} produk — pindahkan dulu produknya"
        )));
    }

    let affected = sqlx::query("DELETE FROM categories WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await?
        .rows_affected();

    if affected == 0 {
        return Err(AppError::NotFound("Kategori".into()));
    }

    Ok(StatusCode::NO_CONTENT)
}
