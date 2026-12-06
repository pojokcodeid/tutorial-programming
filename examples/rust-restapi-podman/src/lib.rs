//! RESTful API Rust: **Axum + SQLx + MariaDB**, dijalankan dengan Podman.
//!
//! Library ini dipisah dari biner supaya integration test di folder
//! `tests/` bisa membangun router yang sama tanpa menjalankan server.

pub mod config;
pub mod database;
pub mod docs;
pub mod error;
pub mod limiter;
pub mod middleware;
pub mod modules;
pub mod pagination;
pub mod response;
pub mod state;

use axum::extract::State;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::routing::{get, patch, post};
use axum::{Json, Router};
use serde_json::json;
use state::AppState;

/// Bangun seluruh route aplikasi.
///
/// Semua route didefinisikan di satu tempat supaya mudah dipindai saat
/// memeriksa endpoint mana yang butuh autentikasi.
pub fn build_router(state: AppState) -> Router {
    Router::new()
        // ---------- publik ----------
        .route("/api/health", get(modules::health::health))
        .route("/api/ready", get(modules::health::ready))
        .route("/api/auth/register", post(modules::auth::register))
        .route("/api/auth/login", post(modules::auth::login))
        .route("/api/auth/refresh", post(modules::auth::refresh))
        .route("/api/auth/logout", post(modules::auth::logout))
        .route("/api-docs", get(docs::swagger_ui))
        .route("/api-docs/openapi.json", get(docs::openapi_json))
        // ---------- butuh login / role ----------
        .route("/api/profile", get(modules::auth::profile))
        .route(
            "/api/users",
            get(modules::users::list).post(modules::users::create),
        )
        .route(
            "/api/users/{id}",
            get(modules::users::detail)
                .put(modules::users::update)
                .delete(modules::users::delete),
        )
        .route(
            "/api/categories",
            get(modules::categories::list).post(modules::categories::create),
        )
        .route(
            "/api/categories/{id}",
            get(modules::categories::detail)
                .put(modules::categories::update)
                .delete(modules::categories::delete),
        )
        .route(
            "/api/products",
            get(modules::products::list).post(modules::products::create),
        )
        .route(
            "/api/products/{id}",
            get(modules::products::detail)
                .put(modules::products::update)
                .delete(modules::products::delete),
        )
        .route(
            "/api/inventory/adjustments",
            post(modules::inventory::adjust),
        )
        .route(
            "/api/inventory/movements",
            get(modules::inventory::movements),
        )
        .route(
            "/api/orders",
            get(modules::orders::list).post(modules::orders::create),
        )
        .route("/api/orders/{id}", get(modules::orders::detail))
        .route(
            "/api/orders/{id}/status",
            patch(modules::orders::update_status),
        )
        .route("/api/reports/sales", get(modules::reports::sales))
        .fallback(not_found)
        .with_state(state)
}

async fn not_found(State(_state): State<AppState>) -> Response {
    (
        StatusCode::NOT_FOUND,
        Json(json!({
            "success": false,
            "message": "Endpoint tidak ditemukan",
        })),
    )
        .into_response()
}
