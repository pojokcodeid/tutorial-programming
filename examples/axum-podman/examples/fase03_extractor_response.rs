//! Fase 3 — Extractor (Path, Query, HeaderMap, Json) & Response (IntoResponse)
//! Jalankan: cargo run --example fase03_extractor_response

use axum::{
    extract::{Path, Query},
    http::{HeaderMap, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use tokio::net::TcpListener;

#[derive(Deserialize)]
struct SearchQuery {
    keyword: Option<String>,
    page: Option<u32>,
}

#[derive(Deserialize)]
struct RegisterPayload {
    name: String,
    email: String,
}

#[derive(Serialize)]
struct RegisterSuccess {
    id: u64,
    name: String,
    email: String,
    source_client: String,
}

struct CreatedJson<T>(T);

impl<T: Serialize> IntoResponse for CreatedJson<T> {
    fn into_response(self) -> Response {
        let mut res = (StatusCode::CREATED, Json(self.0)).into_response();
        res.headers_mut()
            .insert("x-api-version", HeaderValue::from_static("v1"));
        res
    }
}

async fn search_users(
    Path(org): Path<String>,
    Query(q): Query<SearchQuery>,
) -> impl IntoResponse {
    Json(serde_json::json!({
        "org": org,
        "keyword": q.keyword.unwrap_or_default(),
        "page": q.page.unwrap_or(1)
    }))
}

async fn register_user(
    headers: HeaderMap,
    Json(payload): Json<RegisterPayload>,
) -> Result<CreatedJson<RegisterSuccess>, (StatusCode, String)> {
    if !payload.email.contains('@') {
        return Err((StatusCode::BAD_REQUEST, "Email tidak valid".to_string()));
    }
    let client = headers
        .get("user-agent")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("unknown")
        .to_string();

    Ok(CreatedJson(RegisterSuccess {
        id: 101,
        name: payload.name,
        email: payload.email,
        source_client: client,
    }))
}

#[tokio::main]
async fn main() {
    let app = Router::new()
        .route("/orgs/{org}/users", get(search_users))
        .route("/register", post(register_user));

    let listener = TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("Fase 3 server berjalan di http://0.0.0.0:3000");
    axum::serve(listener, app).await.unwrap();
}
