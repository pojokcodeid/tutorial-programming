//! Fase 4 — Application State & Dependency Sharing
//! Jalankan: cargo run --example fase04_state

use axum::{
    extract::State,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, RwLock};
use tokio::net::TcpListener;

#[derive(Clone, Serialize)]
struct Product {
    id: u64,
    name: String,
}

#[derive(Clone)]
struct ProductService {
    items: Arc<RwLock<Vec<Product>>>,
}

impl ProductService {
    fn new() -> Self {
        Self {
            items: Arc::new(RwLock::new(vec![Product {
                id: 1,
                name: "Server Rack".to_string(),
            }])),
        }
    }
}

#[derive(Clone)]
struct AppState {
    app_name: String,
    product_service: Arc<ProductService>,
}

#[derive(Deserialize)]
struct NewProduct {
    name: String,
}

async fn info(State(state): State<AppState>) -> Json<serde_json::Value> {
    Json(serde_json::json!({ "app": state.app_name }))
}

async fn list_items(State(state): State<AppState>) -> Json<Vec<Product>> {
    let items = state.product_service.items.read().unwrap().clone();
    Json(items)
}

async fn add_item(
    State(state): State<AppState>,
    Json(body): Json<NewProduct>,
) -> Json<Product> {
    let mut guard = state.product_service.items.write().unwrap();
    let item = Product {
        id: (guard.len() + 1) as u64,
        name: body.name,
    };
    guard.push(item.clone());
    Json(item)
}

#[tokio::main]
async fn main() {
    let state = AppState {
        app_name: "Axum State Lab".to_string(),
        product_service: Arc::new(ProductService::new()),
    };

    let app = Router::new()
        .route("/info", get(info))
        .route("/items", get(list_items))
        .route("/items", post(add_item))
        .with_state(state);

    let listener = TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("Fase 4 state server berjalan di http://0.0.0.0:3000");
    axum::serve(listener, app).await.unwrap();
}
