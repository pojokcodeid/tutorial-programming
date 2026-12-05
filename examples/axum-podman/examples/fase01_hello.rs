//! Fase 1 — Pengenalan Axum & Proyek Pertama
//! Jalankan: cargo run --example fase01_hello

use axum::{routing::get, Json, Router};
use serde::Serialize;
use tokio::net::TcpListener;

#[derive(Serialize)]
struct Health {
    status: &'static str,
    framework: &'static str,
}

async fn index() -> &'static str {
    "Selamat datang di tutorial Rust Axum!"
}

async fn health() -> Json<Health> {
    Json(Health {
        status: "ok",
        framework: "axum-0.8",
    })
}

#[tokio::main]
async fn main() {
    let port = std::env::var("PORT").unwrap_or_else(|_| "3000".to_string());
    let addr = format!("0.0.0.0:{port}");

    let app = Router::new()
        .route("/", get(index))
        .route("/health", get(health));

    let listener = TcpListener::bind(&addr).await.unwrap();
    println!("Fase 1 server berjalan di http://{addr}");
    axum::serve(listener, app).await.unwrap();
}
