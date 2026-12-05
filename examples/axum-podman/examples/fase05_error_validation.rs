//! Fase 5 — Error Handling Terpusat & Validasi
//! Jalankan: cargo run --example fase05_error_validation

use axum::{routing::post, Json, Router};
use axum_podman::dto::auth::RegisterRequest;
use axum_podman::dto::common::{ApiResponse, ValidatedJson};
use axum_podman::errors::AppError;
use tokio::net::TcpListener;

async fn register_demo(
    ValidatedJson(req): ValidatedJson<RegisterRequest>,
) -> Result<Json<ApiResponse<String>>, AppError> {
    if req.email == "taken@axum.local" {
        return Err(AppError::Conflict("Email sudah terdaftar".to_string()));
    }
    Ok(Json(ApiResponse::ok(
        "Validasi berhasil",
        format!("Halo, {}", req.name),
    )))
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/demo/register", post(register_demo));
    let listener = TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("Fase 5 error & validation berjalan di http://0.0.0.0:3000");
    axum::serve(listener, app).await.unwrap();
}
