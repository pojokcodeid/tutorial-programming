use utoipa::{
    openapi::security::{HttpAuthScheme, HttpBuilder, SecurityScheme},
    Modify, OpenApi,
};

use crate::dto::auth::{AuthTokensResponse, LoginRequest, RefreshTokenRequest, RegisterRequest, UserSummary};
use crate::dto::common::{ApiResponse, PaginatedResponse, PaginationMeta};
use crate::dto::product::{
    CategoryResponse, CreateCategoryRequest, CreateProductRequest, PatchProductRequest,
    ProductResponse, UpdateProductRequest,
};
use crate::dto::user::{CreateUserRequest, UpdateUserRequest, UserResponse};
use crate::errors::ErrorResponse;
use crate::handlers::health::HealthStatus;

struct BearerSecurityAddon;

impl Modify for BearerSecurityAddon {
    fn modify(&self, openapi: &mut utoipa::openapi::OpenApi) {
        let components = openapi.components.get_or_insert_with(Default::default);
        components.add_security_scheme(
            "bearer_auth",
            SecurityScheme::Http(
                HttpBuilder::new()
                    .scheme(HttpAuthScheme::Bearer)
                    .bearer_format("JWT")
                    .build(),
            ),
        );
    }
}

#[derive(OpenApi)]
#[openapi(
    info(
        title = "Axum Company Management API",
        version = "1.0.0",
        description = "REST API Manajemen Perusahaan berbasis Rust Axum + SQLx + MariaDB (Podman)"
    ),
    paths(
        crate::handlers::health::root,
        crate::handlers::health::health,
        crate::handlers::health::ready,
        crate::handlers::auth::register,
        crate::handlers::auth::login,
        crate::handlers::auth::refresh,
        crate::handlers::auth::logout,
        crate::handlers::auth::me,
        crate::handlers::user::list_users,
        crate::handlers::user::get_user,
        crate::handlers::user::create_user,
        crate::handlers::user::update_user,
        crate::handlers::user::delete_user,
        crate::handlers::product::list_categories,
        crate::handlers::product::create_category,
        crate::handlers::product::list_products,
        crate::handlers::product::get_product,
        crate::handlers::product::create_product,
        crate::handlers::product::update_product,
        crate::handlers::product::patch_product,
        crate::handlers::product::delete_product,
    ),
    components(schemas(
        HealthStatus,
        ErrorResponse,
        PaginationMeta,
        RegisterRequest,
        LoginRequest,
        RefreshTokenRequest,
        AuthTokensResponse,
        UserSummary,
        CreateUserRequest,
        UpdateUserRequest,
        UserResponse,
        CreateCategoryRequest,
        CategoryResponse,
        CreateProductRequest,
        UpdateProductRequest,
        PatchProductRequest,
        ProductResponse,
        ApiResponse<AuthTokensResponse>,
        ApiResponse<UserSummary>,
        ApiResponse<UserResponse>,
        ApiResponse<ProductResponse>,
        ApiResponse<CategoryResponse>,
        ApiResponse<Vec<CategoryResponse>>,
        ApiResponse<String>,
        PaginatedResponse<UserResponse>,
        PaginatedResponse<ProductResponse>,
    )),
    modifiers(&BearerSecurityAddon),
    tags(
        (name = "Health", description = "Pemeriksaan kesiapan service & database"),
        (name = "Auth", description = "Registrasi, login, refresh token, logout, dan profil"),
        (name = "Users", description = "Manajemen pengguna (khusus admin)"),
        (name = "Products", description = "Manajemen kategori dan produk")
    )
)]
pub struct ApiDoc;
