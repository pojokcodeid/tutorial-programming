use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};

use crate::app::state::AppState;
use crate::dto::common::{ApiResponse, PaginatedResponse, ValidatedJson};
use crate::dto::user::{CreateUserRequest, UpdateUserRequest, UserListQuery, UserResponse};
use crate::errors::{AppError, ErrorResponse};
use crate::middleware::auth::AdminUser;

#[utoipa::path(
    get,
    path = "/api/v1/users",
    tag = "Users",
    security(("bearer_auth" = [])),
    params(UserListQuery),
    responses(
        (status = 200, description = "Daftar user", body = PaginatedResponse<UserResponse>),
        (status = 403, description = "Khusus admin", body = ErrorResponse)
    )
)]
pub async fn list_users(
    State(state): State<AppState>,
    AdminUser(_admin): AdminUser,
    Query(query): Query<UserListQuery>,
) -> Result<Json<PaginatedResponse<UserResponse>>, AppError> {
    let res = state.user_service.list(query).await?;
    Ok(Json(res))
}

#[utoipa::path(
    get,
    path = "/api/v1/users/{id}",
    tag = "Users",
    security(("bearer_auth" = [])),
    params(("id" = u64, Path, description = "ID User")),
    responses(
        (status = 200, description = "Detail user", body = ApiResponse<UserResponse>),
        (status = 404, description = "Tidak ditemukan", body = ErrorResponse)
    )
)]
pub async fn get_user(
    State(state): State<AppState>,
    AdminUser(_admin): AdminUser,
    Path(id): Path<u64>,
) -> Result<Json<ApiResponse<UserResponse>>, AppError> {
    let user = state.user_service.get(id).await?;
    Ok(Json(ApiResponse::ok("Detail user", user)))
}

#[utoipa::path(
    post,
    path = "/api/v1/users",
    tag = "Users",
    security(("bearer_auth" = [])),
    request_body = CreateUserRequest,
    responses(
        (status = 201, description = "User dibuat", body = ApiResponse<UserResponse>),
        (status = 422, description = "Validasi gagal", body = ErrorResponse)
    )
)]
pub async fn create_user(
    State(state): State<AppState>,
    AdminUser(_admin): AdminUser,
    ValidatedJson(req): ValidatedJson<CreateUserRequest>,
) -> Result<(StatusCode, Json<ApiResponse<UserResponse>>), AppError> {
    let user = state.user_service.create(req).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::ok("User berhasil dibuat", user)),
    ))
}

#[utoipa::path(
    patch,
    path = "/api/v1/users/{id}",
    tag = "Users",
    security(("bearer_auth" = [])),
    params(("id" = u64, Path, description = "ID User")),
    request_body = UpdateUserRequest,
    responses(
        (status = 200, description = "User diperbarui", body = ApiResponse<UserResponse>),
        (status = 404, description = "Tidak ditemukan", body = ErrorResponse)
    )
)]
pub async fn update_user(
    State(state): State<AppState>,
    AdminUser(_admin): AdminUser,
    Path(id): Path<u64>,
    ValidatedJson(req): ValidatedJson<UpdateUserRequest>,
) -> Result<Json<ApiResponse<UserResponse>>, AppError> {
    let user = state.user_service.update(id, req).await?;
    Ok(Json(ApiResponse::ok("User berhasil diperbarui", user)))
}

#[utoipa::path(
    delete,
    path = "/api/v1/users/{id}",
    tag = "Users",
    security(("bearer_auth" = [])),
    params(("id" = u64, Path, description = "ID User")),
    responses(
        (status = 204, description = "User dihapus"),
        (status = 404, description = "Tidak ditemukan", body = ErrorResponse)
    )
)]
pub async fn delete_user(
    State(state): State<AppState>,
    AdminUser(_admin): AdminUser,
    Path(id): Path<u64>,
) -> Result<StatusCode, AppError> {
    state.user_service.delete(id).await?;
    Ok(StatusCode::NO_CONTENT)
}
