use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};

use crate::app::state::AppState;
use crate::dto::common::{ApiResponse, PaginatedResponse, ValidatedJson};
use crate::dto::product::{
    CategoryResponse, CreateCategoryRequest, CreateProductRequest, PatchProductRequest,
    ProductListQuery, ProductResponse, UpdateProductRequest,
};
use crate::errors::{AppError, ErrorResponse};
use crate::middleware::auth::{AdminUser, AuthUser};

#[utoipa::path(
    get,
    path = "/api/v1/categories",
    tag = "Products",
    responses(
        (status = 200, description = "Daftar kategori produk", body = ApiResponse<Vec<CategoryResponse>>)
    )
)]
pub async fn list_categories(
    State(state): State<AppState>,
) -> Result<Json<ApiResponse<Vec<CategoryResponse>>>, AppError> {
    let items = state.product_service.list_categories().await?;
    Ok(Json(ApiResponse::ok("Daftar kategori", items)))
}

#[utoipa::path(
    post,
    path = "/api/v1/categories",
    tag = "Products",
    security(("bearer_auth" = [])),
    request_body = CreateCategoryRequest,
    responses(
        (status = 201, description = "Kategori dibuat", body = ApiResponse<CategoryResponse>)
    )
)]
pub async fn create_category(
    State(state): State<AppState>,
    AdminUser(_admin): AdminUser,
    ValidatedJson(req): ValidatedJson<CreateCategoryRequest>,
) -> Result<(StatusCode, Json<ApiResponse<CategoryResponse>>), AppError> {
    let cat = state.product_service.create_category(req).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::ok("Kategori berhasil dibuat", cat)),
    ))
}

#[utoipa::path(
    get,
    path = "/api/v1/products",
    tag = "Products",
    params(ProductListQuery),
    responses(
        (status = 200, description = "Daftar produk dengan pagination, filter & sort", body = PaginatedResponse<ProductResponse>)
    )
)]
pub async fn list_products(
    State(state): State<AppState>,
    Query(query): Query<ProductListQuery>,
) -> Result<Json<PaginatedResponse<ProductResponse>>, AppError> {
    let res = state.product_service.list(query).await?;
    Ok(Json(res))
}

#[utoipa::path(
    get,
    path = "/api/v1/products/{id}",
    tag = "Products",
    params(("id" = u64, Path, description = "ID Produk")),
    responses(
        (status = 200, description = "Detail produk", body = ApiResponse<ProductResponse>),
        (status = 404, description = "Produk tidak ditemukan", body = ErrorResponse)
    )
)]
pub async fn get_product(
    State(state): State<AppState>,
    Path(id): Path<u64>,
) -> Result<Json<ApiResponse<ProductResponse>>, AppError> {
    let product = state.product_service.get(id).await?;
    Ok(Json(ApiResponse::ok("Detail produk", product)))
}

#[utoipa::path(
    post,
    path = "/api/v1/products",
    tag = "Products",
    security(("bearer_auth" = [])),
    request_body = CreateProductRequest,
    responses(
        (status = 201, description = "Produk dibuat", body = ApiResponse<ProductResponse>),
        (status = 422, description = "Validasi gagal", body = ErrorResponse)
    )
)]
pub async fn create_product(
    State(state): State<AppState>,
    _auth: AuthUser,
    ValidatedJson(req): ValidatedJson<CreateProductRequest>,
) -> Result<(StatusCode, Json<ApiResponse<ProductResponse>>), AppError> {
    let product = state.product_service.create(req).await?;
    Ok((
        StatusCode::CREATED,
        Json(ApiResponse::ok("Produk berhasil dibuat", product)),
    ))
}

#[utoipa::path(
    put,
    path = "/api/v1/products/{id}",
    tag = "Products",
    security(("bearer_auth" = [])),
    params(("id" = u64, Path, description = "ID Produk")),
    request_body = UpdateProductRequest,
    responses(
        (status = 200, description = "Produk diganti penuh", body = ApiResponse<ProductResponse>),
        (status = 404, description = "Produk tidak ditemukan", body = ErrorResponse)
    )
)]
pub async fn update_product(
    State(state): State<AppState>,
    _auth: AuthUser,
    Path(id): Path<u64>,
    ValidatedJson(req): ValidatedJson<UpdateProductRequest>,
) -> Result<Json<ApiResponse<ProductResponse>>, AppError> {
    let product = state.product_service.update(id, req).await?;
    Ok(Json(ApiResponse::ok("Produk berhasil diperbarui", product)))
}

#[utoipa::path(
    patch,
    path = "/api/v1/products/{id}",
    tag = "Products",
    security(("bearer_auth" = [])),
    params(("id" = u64, Path, description = "ID Produk")),
    request_body = PatchProductRequest,
    responses(
        (status = 200, description = "Sebagian field produk diperbarui", body = ApiResponse<ProductResponse>),
        (status = 404, description = "Produk tidak ditemukan", body = ErrorResponse)
    )
)]
pub async fn patch_product(
    State(state): State<AppState>,
    _auth: AuthUser,
    Path(id): Path<u64>,
    ValidatedJson(req): ValidatedJson<PatchProductRequest>,
) -> Result<Json<ApiResponse<ProductResponse>>, AppError> {
    let product = state.product_service.patch(id, req).await?;
    Ok(Json(ApiResponse::ok("Produk berhasil diperbarui", product)))
}

#[utoipa::path(
    delete,
    path = "/api/v1/products/{id}",
    tag = "Products",
    security(("bearer_auth" = [])),
    params(("id" = u64, Path, description = "ID Produk")),
    responses(
        (status = 204, description = "Produk dihapus"),
        (status = 404, description = "Produk tidak ditemukan", body = ErrorResponse)
    )
)]
pub async fn delete_product(
    State(state): State<AppState>,
    AdminUser(_admin): AdminUser,
    Path(id): Path<u64>,
) -> Result<StatusCode, AppError> {
    state.product_service.delete(id).await?;
    Ok(StatusCode::NO_CONTENT)
}
