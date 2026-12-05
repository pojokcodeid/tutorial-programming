use axum::{extract::State, http::StatusCode, Json};

use crate::app::state::AppState;
use crate::dto::auth::{
    AuthTokensResponse, LoginRequest, RefreshTokenRequest, RegisterRequest, UserSummary,
};
use crate::dto::common::{ApiResponse, ValidatedJson};
use crate::errors::{AppError, ErrorResponse};
use crate::middleware::auth::AuthUser;

#[utoipa::path(
    post,
    path = "/api/v1/auth/register",
    tag = "Auth",
    request_body = RegisterRequest,
    responses(
        (status = 201, description = "Registrasi berhasil", body = ApiResponse<AuthTokensResponse>),
        (status = 409, description = "Email sudah terdaftar", body = ErrorResponse),
        (status = 422, description = "Validasi gagal", body = ErrorResponse)
    )
)]
pub async fn register(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<RegisterRequest>,
) -> Result<(StatusCode, Json<ApiResponse<AuthTokensResponse>>), AppError> {
    let tokens = state.auth_service.register(req).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::ok("Registrasi berhasil", tokens)),
    ))
}

#[utoipa::path(
    post,
    path = "/api/v1/auth/login",
    tag = "Auth",
    request_body = LoginRequest,
    responses(
        (status = 200, description = "Login berhasil", body = ApiResponse<AuthTokensResponse>),
        (status = 401, description = "Kredensial salah", body = ErrorResponse)
    )
)]
pub async fn login(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<LoginRequest>,
) -> Result<Json<ApiResponse<AuthTokensResponse>>, AppError> {
    let tokens = state.auth_service.login(req).await?;
    Ok(Json(ApiResponse::ok("Login berhasil", tokens)))
}

#[utoipa::path(
    post,
    path = "/api/v1/auth/refresh",
    tag = "Auth",
    request_body = RefreshTokenRequest,
    responses(
        (status = 200, description = "Token diperbarui", body = ApiResponse<AuthTokensResponse>),
        (status = 401, description = "Refresh token tidak valid", body = ErrorResponse)
    )
)]
pub async fn refresh(
    State(state): State<AppState>,
    ValidatedJson(req): ValidatedJson<RefreshTokenRequest>,
) -> Result<Json<ApiResponse<AuthTokensResponse>>, AppError> {
    let tokens = state.auth_service.refresh(&req.refresh_token).await?;
    Ok(Json(ApiResponse::ok("Token diperbarui", tokens)))
}

#[utoipa::path(
    post,
    path = "/api/v1/auth/logout",
    tag = "Auth",
    security(("bearer_auth" = [])),
    request_body = RefreshTokenRequest,
    responses(
        (status = 200, description = "Logout berhasil", body = ApiResponse<String>),
        (status = 401, description = "Unauthorized", body = ErrorResponse)
    )
)]
pub async fn logout(
    State(state): State<AppState>,
    auth: AuthUser,
    body: Option<Json<RefreshTokenRequest>>,
) -> Result<Json<ApiResponse<String>>, AppError> {
    let rt = body.map(|Json(b)| b.refresh_token);
    state.auth_service.logout(auth.id, rt.as_deref()).await?;
    Ok(Json(ApiResponse::ok(
        "Logout berhasil",
        "Token telah dicabut".to_string(),
    )))
}

#[utoipa::path(
    get,
    path = "/api/v1/auth/me",
    tag = "Auth",
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Profil user saat ini", body = ApiResponse<UserSummary>),
        (status = 401, description = "Unauthorized", body = ErrorResponse)
    )
)]
pub async fn me(
    State(state): State<AppState>,
    auth: AuthUser,
) -> Result<Json<ApiResponse<UserSummary>>, AppError> {
    let profile = state.auth_service.me(auth.id).await?;
    Ok(Json(ApiResponse::ok("Profil user", profile)))
}
