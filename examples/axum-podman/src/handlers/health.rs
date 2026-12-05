use axum::{extract::State, http::StatusCode, response::IntoResponse, Json};
use serde::Serialize;
use utoipa::ToSchema;

use crate::app::state::AppState;

#[derive(Debug, Serialize, ToSchema)]
pub struct HealthStatus {
    pub status: String,
    pub service: String,
}

#[utoipa::path(
    get,
    path = "/",
    tag = "Health",
    responses(
        (status = 200, description = "Pesan selamat datang", body = HealthStatus)
    )
)]
pub async fn root() -> impl IntoResponse {
    Json(HealthStatus {
        status: "ok".to_string(),
        service: "Axum Company Management API".to_string(),
    })
}

#[utoipa::path(
    get,
    path = "/health",
    tag = "Health",
    responses(
        (status = 200, description = "Liveness probe", body = HealthStatus)
    )
)]
pub async fn health() -> impl IntoResponse {
    Json(HealthStatus {
        status: "ok".to_string(),
        service: "axum-company-api".to_string(),
    })
}

#[utoipa::path(
    get,
    path = "/ready",
    tag = "Health",
    responses(
        (status = 200, description = "Database siap melayani", body = HealthStatus),
        (status = 503, description = "Database belum siap", body = HealthStatus)
    )
)]
pub async fn ready(State(state): State<AppState>) -> impl IntoResponse {
    let ok = sqlx::query_scalar::<_, i32>("SELECT 1")
        .fetch_one(&state.db)
        .await
        .is_ok();

    if ok {
        (
            StatusCode::OK,
            Json(HealthStatus {
                status: "ready".to_string(),
                service: "mariadb-connected".to_string(),
            }),
        )
    } else {
        (
            StatusCode::SERVICE_UNAVAILABLE,
            Json(HealthStatus {
                status: "unavailable".to_string(),
                service: "mariadb-disconnected".to_string(),
            }),
        )
    }
}
