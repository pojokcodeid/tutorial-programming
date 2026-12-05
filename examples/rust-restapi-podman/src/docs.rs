//! Definisi OpenAPI dengan `utoipa`.
//!
//! Dokumen dihasilkan dari anotasi yang menempel di handler, sehingga
//! dokumentasi dan implementasi tidak mudah berjalan terpisah.

use utoipa::openapi::security::{HttpAuthScheme, HttpBuilder, SecurityScheme};
use utoipa::{Modify, OpenApi};

#[derive(OpenApi)]
#[openapi(
    paths(
        crate::modules::health::health,
        crate::modules::health::ready,
        crate::modules::auth::handlers::register,
        crate::modules::auth::handlers::login,
        crate::modules::auth::handlers::refresh,
        crate::modules::auth::handlers::profile,
        crate::modules::users::list,
        crate::modules::users::create,
        crate::modules::products::list,
        crate::modules::products::create,
        crate::modules::products::detail,
        crate::modules::orders::create,
        crate::modules::orders::list,
        crate::modules::reports::sales,
    ),
    components(schemas(
        crate::modules::auth::dto::RegisterRequest,
        crate::modules::auth::dto::LoginRequest,
        crate::modules::auth::dto::RefreshRequest,
        crate::modules::auth::dto::AuthResponse,
        crate::modules::auth::dto::UserResponse,
        crate::modules::users::CreateUserRequest,
        crate::modules::users::UpdateUserRequest,
        crate::modules::users::UserView,
        crate::modules::products::ProductRequest,
        crate::modules::products::ProductView,
        crate::modules::orders::CreateOrderRequest,
        crate::modules::orders::CreateOrderItem,
        crate::modules::orders::OrderView,
        crate::modules::orders::OrderItemView,
        crate::modules::orders::UpdateStatusRequest,
        crate::modules::reports::SalesReport,
        crate::modules::reports::SalesSummary,
        crate::modules::reports::TopProduct,
        crate::modules::reports::StatusCount,
        crate::pagination::Pagination,
    )),
    tags(
        (name = "Health", description = "Liveness & readiness probe"),
        (name = "Auth", description = "Registrasi, login, refresh token"),
        (name = "Users", description = "Manajemen user (admin)"),
        (name = "Products", description = "Katalog produk"),
        (name = "Orders", description = "Pemesanan produk"),
        (name = "Reports", description = "Laporan penjualan (admin)"),
    ),
    modifiers(&SecurityAddon),
    info(
        title = "Rust RESTful API — Inventory & Order Management",
        version = "0.1.0",
        description = "Contoh Axum + SQLx + MariaDB untuk tutorial Belajar Koding.",
        license(name = "MIT")
    )
)]
pub struct ApiDoc;

struct SecurityAddon;

impl Modify for SecurityAddon {
    fn modify(&self, openapi: &mut utoipa::openapi::OpenApi) {
        if let Some(components) = openapi.components.as_mut() {
            components.add_security_scheme(
                "bearerAuth",
                SecurityScheme::Http(
                    HttpBuilder::new().scheme(HttpAuthScheme::Bearer).build(),
                ),
            );
        }
    }
}

/// Serialisasi dokumen ke JSON.
pub fn json() -> String {
    ApiDoc::openapi().to_pretty_json().unwrap_or_default()
}

/// Halaman dokumentasi (Swagger UI dari CDN) — sengaja ringan agar
/// image container tidak perlu membundel aset Swagger.
pub async fn swagger_ui() -> axum::response::Html<&'static str> {
    axum::response::Html(PAGE)
}

pub async fn openapi_json() -> axum::Json<utoipa::openapi::OpenApi> {
    axum::Json(ApiDoc::openapi())
}

const PAGE: &str = r#"<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>API Docs — Rust RESTful API</title>
<link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
<style>body{margin:0;background:#fafafa}</style>
</head>
<body>
<div id="ui"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>
window.onload = function () {
  window.ui = SwaggerUIBundle({
    url: '/api-docs/openapi.json',
    dom_id: '#ui',
    deepLinking: true,
    tryItOutEnabled: true
  });
};
</script>
</body>
</html>
"#;
