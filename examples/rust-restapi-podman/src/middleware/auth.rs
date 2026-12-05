//! Extractor autentikasi berbasis JWT.
//!
//! Axum memanggil `from_request_parts` SEBELUM handler. Bila token tidak
//! valid, request berhenti di sini dan handler tidak pernah dijalankan —
//! inilah "gerbang" otorisasi.

use crate::error::AppError;
use crate::modules::auth::token;
use crate::state::{AppState, CurrentUser};
use axum::extract::FromRequestParts;
use axum::http::request::Parts;
use axum::http::header;

/// Extractor untuk endpoint yang butuh login.
///
/// ```ignore
/// async fn me(State(s): State<AppState>, user: AuthUser) { /* ... */ }
/// ```
#[derive(Debug, Clone)]
pub struct AuthUser(pub CurrentUser);

/// Extractor untuk endpoint yang hanya boleh diakses admin.
#[derive(Debug, Clone)]
pub struct AdminUser(pub CurrentUser);

impl FromRequestParts<AppState> for AuthUser {
    type Rejection = AppError;

    fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> impl std::future::Future<Output = Result<Self, Self::Rejection>> + Send {
        async move {
            let token = bearer_token(parts)?;
            let claims = token::verify(&state.config.jwt_secret, &token, "access")?;
            Ok(AuthUser(CurrentUser {
                id: claims.sub,
                role: claims.role,
                email: claims.email,
            }))
        }
    }
}

impl FromRequestParts<AppState> for AdminUser {
    type Rejection = AppError;

    fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> impl std::future::Future<Output = Result<Self, Self::Rejection>> + Send {
        async move {
            let token = bearer_token(parts)?;
            let claims = token::verify(&state.config.jwt_secret, &token, "access")?;
            let user = CurrentUser {
                id: claims.sub,
                role: claims.role,
                email: claims.email,
            };
            if !user.is_admin() {
                tracing::warn!(user_id = user.id, "akses admin ditolak");
                return Err(AppError::Forbidden);
            }
            Ok(AdminUser(user))
        }
    }
}

/// Ambil nilai header `Authorization: Bearer <token>`.
fn bearer_token(parts: &Parts) -> Result<String, AppError> {
    let raw = parts
        .headers
        .get(header::AUTHORIZATION)
        .and_then(|v| v.to_str().ok())
        .ok_or_else(|| AppError::Unauthorized("Header Authorization tidak ditemukan".into()))?;

    raw.strip_prefix("Bearer ")
        .map(str::to_string)
        .ok_or_else(|| AppError::Unauthorized("Format header harus: Bearer <token>".into()))
}
