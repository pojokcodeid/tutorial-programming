//! Health check (liveness) & readiness check.
//!
//! - `/api/health`  → proses hidup? Tidak menyentuh database (liveness).
//! - `/api/ready`   → siap melayani? Memastikan database bisa dihubungi
//!                    (readiness). Inilah yang dipakai healthcheck container.

use crate::state::AppState;
use axum::extract::State;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde_json::json;
use std::time::Instant;

#[utoipa::path(
    get,
    path = "/api/health",
    tag = "Health",
    summary = "Liveness probe",
    description = "Menjawab selama proses API masih berjalan. Tidak menyentuh database.",
    responses(
        (status = 200, description = "Proses hidup", body = Object),
        (status = 404, description = "Endpoint tidak ditemukan", body = Object)
    )
)]
pub async fn health(State(_state): State<AppState>) -> Response {
    Json(json!({
        "success": true,
        "message": "ok",
        "data": {
            "status": "healthy",
            "version": env!("CARGO_PKG_VERSION"),
            "uptime_seconds": uptime_seconds(),
        }
    }))
    .into_response()
}

#[utoipa::path(
    get,
    path = "/api/ready",
    tag = "Health",
    summary = "Readiness probe",
    description = "Memeriksa apakah database masih bisa dihubungi. Memakai 503 bila tidak.",
    responses(
        (status = 200, description = "Siap melayani", body = Object),
        (status = 503, description = "Database tidak terjangkau", body = Object)
    )
)]
pub async fn ready(State(state): State<AppState>) -> Response {
    if crate::database::ping(&state.pool).await {
        (
            StatusCode::OK,
            Json(json!({
                "success": true,
                "message": "ready",
                "data": { "database": "up" }
            })),
        )
            .into_response()
    } else {
        // 503 membuat orkestrator menahan trafik ke instance ini
        // sampai databasenya kembali.
        (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(json!({
                "success": false,
                "message": "database tidak terjangkau",
                "data": { "database": "down" }
            })),
        )
            .into_response()
    }
}

fn uptime_seconds() -> u64 {
    static START: std::sync::OnceLock<Instant> = std::sync::OnceLock::new();
    START.get_or_init(Instant::now).elapsed().as_secs()
}
