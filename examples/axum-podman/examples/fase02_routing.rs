//! Fase 2 — Routing, Nested Router, Path Parameter & Fallback
//! Jalankan: cargo run --example fase02_routing

use axum::{
    extract::Path,
    http::StatusCode,
    response::IntoResponse,
    routing::get,
    Json, Router,
};
use serde_json::json;
use tokio::net::TcpListener;

fn product_routes() -> Router {
    Router::new()
        .route("/", get(list_products).post(create_product))
        .route(
            "/{id}",
            get(get_product)
                .put(replace_product)
                .patch(update_product)
                .delete(delete_product),
        )
}

async fn list_products() -> impl IntoResponse {
    Json(json!([{ "id": 1, "name": "Laptop Pro" }]))
}

async fn get_product(Path(id): Path<u64>) -> impl IntoResponse {
    Json(json!({ "id": id, "name": "Laptop Pro" }))
}

async fn create_product() -> impl IntoResponse {
    (StatusCode::CREATED, Json(json!({ "message": "Produk dibuat" })))
}

async fn replace_product(Path(id): Path<u64>) -> impl IntoResponse {
    Json(json!({ "id": id, "updated": "full" }))
}

async fn update_product(Path(id): Path<u64>) -> impl IntoResponse {
    Json(json!({ "id": id, "updated": "partial" }))
}

async fn delete_product(Path(id): Path<u64>) -> impl IntoResponse {
    (StatusCode::NO_CONTENT, format!("deleted {id}"))
}

async fn fallback() -> impl IntoResponse {
    (
        StatusCode::NOT_FOUND,
        Json(json!({ "success": false, "message": "Route tidak ditemukan" })),
    )
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .nest("/products", product_routes())
        .fallback(fallback);

    let listener = TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("Fase 2 routing berjalan di http://0.0.0.0:3000");
    axum::serve(listener, app).await.unwrap();
}
