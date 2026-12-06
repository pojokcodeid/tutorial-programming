//! Modul user management (CRUD, khusus admin).

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AdminUser;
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
pub struct UserView {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub role: String,
    pub created_at: String,
}

#[derive(Debug, sqlx::FromRow)]
struct UserRow {
    id: u64,
    name: String,
    email: String,
    role: String,
    created_at: chrono::NaiveDateTime,
}

impl From<UserRow> for UserView {
    fn from(r: UserRow) -> Self {
        UserView {
            id: r.id,
            name: r.name,
            email: r.email,
            role: r.role,
            created_at: r.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
        }
    }
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct CreateUserRequest {
    pub name: String,
    pub email: String,
    pub password: String,
    pub role: Option<String>,
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct UpdateUserRequest {
    pub name: Option<String>,
    pub email: Option<String>,
    pub role: Option<String>,
}

fn validate_role(role: &str) -> bool {
    role == "admin" || role == "user"
}

fn validate_create(req: &CreateUserRequest) -> AppResult<()> {
    let mut errors: HashMap<String, Vec<String>> = HashMap::new();
    if req.name.trim().is_empty() || req.name.trim().len() > 100 {
        errors.entry("name".into()).or_default().push("Nama 1–100 karakter".into());
    }
    if !req.email.contains('@') {
        errors.entry("email".into()).or_default().push("Format email tidak valid".into());
    }
    if req.password.len() < 8 {
        errors.entry("password".into()).or_default().push("Password minimal 8 karakter".into());
    }
    if let Some(role) = &req.role {
        if !validate_role(role) {
            errors.entry("role".into()).or_default().push("Role hanya admin atau user".into());
        }
    }
    if errors.is_empty() {
        Ok(())
    } else {
        Err(AppError::Validation(errors))
    }
}

const COLUMNS: &[&str] = &["id", "name", "email", "created_at"];

#[utoipa::path(
    get,
    path = "/api/users",
    tag = "Users",
    summary = "Daftar user (admin)",
    params(
        ("page" = Option<u64>, Query, description = "Nomor halaman, mulai dari 1"),
        ("per_page" = Option<u64>, Query, description = "Jumlah baris per halaman, maksimal 100"),
        ("q" = Option<String>, Query, description = "Cari nama atau email"),
        ("sort" = Option<String>, Query, description = "id | name | email | created_at"),
        ("order" = Option<String>, Query, description = "asc | desc")
    ),
    security(("bearerAuth" = [])),
    responses(
        (status = 200, description = "Daftar user", body = Object),
        (status = 401, description = "Belum login", body = Object),
        (status = 403, description = "Bukan admin", body = Object)
    )
)]
pub async fn list(
    State(state): State<AppState>,
    _admin: AdminUser,
    Query(query): Query<ListQuery>,
) -> AppResult<impl IntoResponse> {
    let p: Pagination = query.pagination;
    let sort = sanitize_sort(query.sort.as_deref(), COLUMNS, "id");
    let order = sanitize_order(query.order.as_deref());
    let search = query.q.clone().unwrap_or_default();

    // LIMIT/OFFSET diikat sebagai parameter, bukan disisipkan ke string SQL.
    let rows = sqlx::query_as::<_, UserRow>(&format!(
        "SELECT id, name, email, role, created_at FROM users
         WHERE name LIKE ? OR email LIKE ?
         ORDER BY {sort} {order} LIMIT ? OFFSET ?"
    ))
    .bind(format!("%{search}%"))
    .bind(format!("%{search}%"))
    .bind(p.per_page())
    .bind(p.offset())
    .fetch_all(&state.pool)
    .await?;

    // COUNT(*) di MariaDB bertipe BIGINT (signed) — decode sebagai i64 dulu,
    // baru dipakai untuk meta pagination.
    let total: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM users WHERE name LIKE ? OR email LIKE ?")
            .bind(format!("%{search}%"))
            .bind(format!("%{search}%"))
            .fetch_one(&state.pool)
            .await?;

    let data: Vec<UserView> = rows.into_iter().map(Into::into).collect();
    Ok(response::list(
        "Daftar user",
        data,
        p.page(),
        p.per_page(),
        total as u64,
    ))
}

pub async fn detail(
    State(state): State<AppState>,
    _admin: AdminUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    let row = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::NotFound("User".into()))?;

    Ok(response::ok("User ditemukan", UserView::from(row)))
}

#[utoipa::path(
    post,
    path = "/api/users",
    tag = "Users",
    summary = "Buat user baru (admin)",
    request_body = CreateUserRequest,
    security(("bearerAuth" = [])),
    responses(
        (status = 201, description = "User dibuat", body = UserView),
        (status = 409, description = "Email sudah terdaftar", body = Object),
        (status = 422, description = "Validasi gagal", body = Object)
    )
)]
pub async fn create(
    State(state): State<AppState>,
    _admin: AdminUser,
    Json(req): Json<CreateUserRequest>,
) -> AppResult<impl IntoResponse> {
    validate_create(&req)?;

    let exists: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users WHERE email = ?")
        .bind(req.email.trim())
        .fetch_one(&state.pool)
        .await?;
    if exists > 0 {
        return Err(AppError::Conflict("Email sudah terdaftar".into()));
    }

    let hash = crate::modules::auth::password::hash_password(&req.password)?;
    let role = req.role.as_deref().unwrap_or("user");

    let id = sqlx::query("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)")
        .bind(req.name.trim())
        .bind(req.email.trim())
        .bind(&hash)
        .bind(role)
        .execute(&state.pool)
        .await?
        .last_insert_id();

    let row = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
    )
    .bind(id)
    .fetch_one(&state.pool)
    .await?;

    tracing::info!(user_id = id, "user dibuat oleh admin");
    Ok((
        StatusCode::CREATED,
        [(header::LOCATION, format!("/api/users/{id}"))],
        response::created("User dibuat", UserView::from(row)),
    ))
}

pub async fn update(
    State(state): State<AppState>,
    _admin: AdminUser,
    Path(id): Path<u64>,
    Json(req): Json<UpdateUserRequest>,
) -> AppResult<impl IntoResponse> {
    if let Some(role) = &req.role {
        if !validate_role(role) {
            return Err(AppError::Validation(HashMap::from([(
                "role".to_string(),
                vec!["Role hanya admin atau user".to_string()],
            )])));
        }
    }

    let affected = sqlx::query(
        "UPDATE users SET
            name  = COALESCE(?, name),
            email = COALESCE(?, email),
            role  = COALESCE(?, role)
         WHERE id = ?",
    )
    .bind(req.name.as_deref().map(str::trim))
    .bind(req.email.as_deref().map(str::trim))
    .bind(req.role.as_deref())
    .bind(id)
    .execute(&state.pool)
    .await?
    .rows_affected();

    if affected == 0 {
        return Err(AppError::NotFound("User".into()));
    }

    let row = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
    )
    .bind(id)
    .fetch_one(&state.pool)
    .await?;

    tracing::info!(user_id = id, "user diperbarui");
    Ok(response::ok("User diperbarui", UserView::from(row)))
}

pub async fn delete(
    State(state): State<AppState>,
    admin: AdminUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    if admin.0.id == id {
        return Err(AppError::Conflict(
            "Tidak bisa menghapus akun yang sedang login".into(),
        ));
    }

    let affected = sqlx::query("DELETE FROM users WHERE id = ?")
        .bind(id)
        .execute(&state.pool)
        .await?
        .rows_affected();

    if affected == 0 {
        return Err(AppError::NotFound("User".into()));
    }

    tracing::warn!(user_id = id, "user dihapus");
    Ok(StatusCode::NO_CONTENT)
}
