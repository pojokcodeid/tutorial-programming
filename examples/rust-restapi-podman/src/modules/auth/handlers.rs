//! Handler & service modul auth: register, login, refresh, logout, profile.

use crate::error::{AppError, AppResult};
use crate::middleware::auth::{AdminUser, AuthUser};
use crate::middleware::client_ip::ClientIp;
use crate::modules::auth::dto::{
    AuthResponse, LoginRequest, RefreshRequest, RegisterRequest, UserResponse, UserRow,
};
use crate::modules::auth::{password, token};
use crate::response;
use crate::state::AppState;
use axum::extract::{Path, State};
use axum::http::{header, StatusCode};
use axum::response::IntoResponse;
use axum::Json;
use chrono::{Duration, Utc};
use serde_json::json;
use sqlx::MySqlPool;
use std::collections::HashMap;

// ------------------------------------------------------------
// Validasi
// ------------------------------------------------------------

fn validate_register(req: &RegisterRequest) -> AppResult<()> {
    let mut errors: HashMap<String, Vec<String>> = HashMap::new();

    if req.name.trim().is_empty() {
        errors.entry("name".into()).or_default().push("Nama wajib diisi".into());
    } else if req.name.trim().len() > 100 {
        errors.entry("name".into()).or_default().push("Nama maksimal 100 karakter".into());
    }

    if req.email.trim().is_empty() {
        errors.entry("email".into()).or_default().push("Email wajib diisi".into());
    } else if !req.email.contains('@') || req.email.trim().len() > 190 {
        errors.entry("email".into()).or_default().push("Format email tidak valid".into());
    }

    if req.password.len() < 8 {
        errors
            .entry("password".into())
            .or_default()
            .push("Password minimal 8 karakter".into());
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(AppError::Validation(errors))
    }
}

// ------------------------------------------------------------
// Register
// ------------------------------------------------------------

#[utoipa::path(
    post,
    path = "/api/auth/register",
    tag = "Auth",
    summary = "Daftar akun baru",
    request_body = RegisterRequest,
    responses(
        (status = 201, description = "Registrasi berhasil", body = UserResponse),
        (status = 409, description = "Email sudah terdaftar", body = Object),
        (status = 422, description = "Validasi gagal", body = Object)
    )
)]
pub async fn register(
    State(state): State<AppState>,
    Json(req): Json<RegisterRequest>,
) -> AppResult<impl IntoResponse> {
    validate_register(&req)?;

    // Cek duplikasi dulu supaya pesannya jelas (409, bukan error 500).
    let exists = sqlx::query_scalar::<_, i64>(
        "SELECT COUNT(*) FROM users WHERE email = ?",
    )
    .bind(req.email.trim())
    .fetch_one(&state.pool)
    .await?;

    if exists > 0 {
        return Err(AppError::Conflict("Email sudah terdaftar".into()));
    }

    let hash = password::hash_password(&req.password)?;
    let id = sqlx::query(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')",
    )
    .bind(req.name.trim())
    .bind(req.email.trim())
    .bind(&hash)
    .execute(&state.pool)
    .await?
    .last_insert_id();

    let user = find_by_id(&state.pool, id).await?;
    tracing::info!(user_id = id, "user baru terdaftar");

    Ok((
        StatusCode::CREATED,
        [(header::LOCATION, "/api/profile".to_string())],
        response::created("Registrasi berhasil", user.to_response()),
    ))
}

// ------------------------------------------------------------
// Login
// ------------------------------------------------------------

#[utoipa::path(
    post,
    path = "/api/auth/login",
    tag = "Auth",
    summary = "Masuk dan ambil pasangan token",
    request_body = LoginRequest,
    responses(
        (status = 200, description = "Login berhasil", body = AuthResponse),
        (status = 401, description = "Email atau password salah", body = Object)
    )
)]
pub async fn login(
    State(state): State<AppState>,
    ip: ClientIp,
    Json(req): Json<LoginRequest>,
) -> AppResult<impl IntoResponse> {
    // Diperiksa SEBELUM password diverifikasi: penyerang membayar biaya
    // yang sama tanpa pernah tahu apakah passwordnya benar.
    let key = format!("{}|{}", ip.0, req.email.trim().to_lowercase());
    if !state.limiter.allow(
        &key,
        state.config.login_rate_max,
        std::time::Duration::from_secs(state.config.login_rate_window_seconds),
    ) {
        return Err(AppError::RateLimited);
    }

    let user = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?",
    )
    .bind(req.email.trim())
    .fetch_optional(&state.pool)
    .await?;

    let user = match user {
        Some(u) => u,
        None => {
            // Pesan sengaja sama untuk "email tak ada" dan "password salah"
            // agar penyerang tidak bisa menebak daftar email.
            tracing::warn!(email = %req.email, "login gagal: email tidak ditemukan");
            return Err(AppError::Unauthorized("Email atau password salah".into()));
        }
    };

    if !password::verify_password(&req.password, &user.password_hash) {
        tracing::warn!(user_id = user.id, "login gagal: password salah");
        return Err(AppError::Unauthorized("Email atau password salah".into()));
    }

    let tokens = issue_token_pair(&state, &user).await?;
    tracing::info!(user_id = user.id, "login berhasil");

    Ok(Json(tokens))
}

/// Buat access + refresh token, lalu simpan hash refresh token ke database.
pub async fn issue_token_pair(state: &AppState, user: &UserRow) -> Result<AuthResponse, AppError> {
    let cfg = &state.config;
    let (access, _) = token::issue(
        &cfg.jwt_secret,
        user.id,
        &user.email,
        &user.role,
        "access",
        cfg.jwt_access_ttl_seconds,
    )?;
    let (refresh, claims) = token::issue(
        &cfg.jwt_secret,
        user.id,
        &user.email,
        &user.role,
        "refresh",
        cfg.jwt_refresh_ttl_seconds,
    )?;

    sqlx::query(
        "INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
    )
    .bind(user.id)
    .bind(token::hash_token(&refresh))
    .bind(Utc::now().naive_utc() + Duration::seconds(cfg.jwt_refresh_ttl_seconds as i64))
    .execute(&state.pool)
    .await?;

    // Buang refresh token lama milik user ini yang sudah kedaluwarsa.
    sqlx::query("DELETE FROM refresh_tokens WHERE user_id = ? AND expires_at < NOW()")
        .bind(user.id)
        .execute(&state.pool)
        .await?;

    let _ = claims;
    Ok(AuthResponse {
        access_token: access,
        refresh_token: refresh,
        expires_in: cfg.jwt_access_ttl_seconds,
        token_type: "Bearer".into(),
        user: user.to_response(),
    })
}

// ------------------------------------------------------------
// Refresh & logout
// ------------------------------------------------------------

#[utoipa::path(
    post,
    path = "/api/auth/refresh",
    tag = "Auth",
    summary = "Tukar refresh token dengan pasangan token baru",
    request_body = RefreshRequest,
    responses(
        (status = 200, description = "Token diperbarui", body = AuthResponse),
        (status = 401, description = "Refresh token dicabut atau kedaluwarsa", body = Object)
    )
)]
pub async fn refresh(
    State(state): State<AppState>,
    Json(req): Json<RefreshRequest>,
) -> AppResult<impl IntoResponse> {
    let claims = token::verify(&state.config.jwt_secret, &req.refresh_token, "refresh")?;
    let hash = token::hash_token(&req.refresh_token);

    let stored = sqlx::query_scalar::<_, u64>(
        "SELECT id FROM refresh_tokens WHERE token_hash = ? AND revoked = 0 AND expires_at > NOW()",
    )
    .bind(&hash)
    .fetch_optional(&state.pool)
    .await?;

    if stored.is_none() {
        return Err(AppError::Unauthorized(
            "Refresh token sudah dicabut atau kedaluwarsa".into(),
        ));
    }

    let user = find_by_id(&state.pool, claims.sub).await?;

    // Refresh token bersifat sekali pakai: yang lama langsung dicabut.
    sqlx::query("UPDATE refresh_tokens SET revoked = 1 WHERE id = ?")
        .bind(stored.unwrap())
        .execute(&state.pool)
        .await?;

    let tokens = issue_token_pair(&state, &user).await?;
    tracing::info!(user_id = user.id, "token diperbarui");
    Ok(Json(tokens))
}

pub async fn logout(
    State(state): State<AppState>,
    Json(req): Json<RefreshRequest>,
) -> AppResult<impl IntoResponse> {
    // Cabut token terlepas dari validitasnya — logout harus selalu berhasil
    // di mata klien.
    let result = sqlx::query("UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?")
        .bind(token::hash_token(&req.refresh_token))
        .execute(&state.pool)
        .await?;

    tracing::info!(rows_affected = result.rows_affected(), "logout");
    Ok(Json(json!({
        "success": true,
        "message": "Berhasil logout",
    })))
}

// ------------------------------------------------------------
// Profile (dilindungi auth)
// ------------------------------------------------------------

#[utoipa::path(
    get,
    path = "/api/profile",
    tag = "Auth",
    summary = "Profil user yang sedang login",
    security(("bearerAuth" = [])),
    responses(
        (status = 200, description = "Profil ditemukan", body = UserResponse),
        (status = 401, description = "Token tidak valid", body = Object)
    )
)]
pub async fn profile(
    State(state): State<AppState>,
    user: AuthUser,
) -> AppResult<impl IntoResponse> {
    let row = find_by_id(&state.pool, user.0.id).await?;
    Ok(response::ok("Profil ditemukan", row.to_response()))
}

/// Daftar user — hanya admin.
pub async fn list_users(
    State(state): State<AppState>,
    _admin: AdminUser,
) -> AppResult<impl IntoResponse> {
    let rows = sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, password_hash, role, created_at FROM users ORDER BY id",
    )
    .fetch_all(&state.pool)
    .await?;

    let data: Vec<UserResponse> = rows.iter().map(|r| r.to_response()).collect();
    let total = data.len() as u64;
    Ok(response::list("Daftar user", data, 1, 100, total))
}

pub async fn detail_user(
    State(state): State<AppState>,
    _admin: AdminUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    let row = find_by_id(&state.pool, id).await?;
    Ok(response::ok("User ditemukan", row.to_response()))
}

// ------------------------------------------------------------
// Helper
// ------------------------------------------------------------

async fn find_by_id(pool: &MySqlPool, id: u64) -> AppResult<UserRow> {
    sqlx::query_as::<_, UserRow>(
        "SELECT id, name, email, password_hash, role, created_at FROM users WHERE id = ?",
    )
    .bind(id)
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| AppError::NotFound("User".into()))
}

// ------------------------------------------------------------
// Seed admin — dijalankan sekali saat startup
// ------------------------------------------------------------

/// Pastikan selalu ada akun `admin` agar pelajaran bisa langsung dicoba.
pub async fn seed_admin(pool: &MySqlPool) -> Result<(), AppError> {
    let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users WHERE role = 'admin'")
        .fetch_one(pool)
        .await?;
    if count > 0 {
        return Ok(());
    }

    let hash = password::hash_password("admin12345")?;
    sqlx::query(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
    )
    .bind("Administrator")
    .bind("admin@example.com")
    .bind(&hash)
    .execute(pool)
    .await?;
    tracing::info!("akun admin dibuat (admin@example.com / admin12345)");
    Ok(())
}
