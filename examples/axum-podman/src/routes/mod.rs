use axum::{
    http::StatusCode,
    middleware,
    response::{Html, IntoResponse},
    routing::get,
    Json, Router,
};
use utoipa::OpenApi;

use crate::app::state::AppState;
use crate::docs::ApiDoc;
use crate::errors::AppError;
use crate::handlers::health;
use crate::middleware::rate_limit::rate_limit_middleware;
use crate::middleware::security::security_headers_middleware;

pub mod auth;
pub mod product;
pub mod user;

pub fn build_router(state: AppState) -> Router {
    let api_v1 = Router::new()
        .nest("/auth", auth::router())
        .nest("/users", user::router())
        .nest("/products", product::router())
        .nest("/categories", product::category_router());

    Router::new()
        .route("/", get(health::root))
        .route("/health", get(health::health))
        .route("/ready", get(health::ready))
        .route("/api-docs/openapi.json", get(openapi_json))
        .route("/docs", get(docs_ui))
        .nest("/api/v1", api_v1)
        .fallback(not_found_handler)
        .layer(middleware::from_fn_with_state(
            state.clone(),
            rate_limit_middleware,
        ))
        .layer(middleware::from_fn(security_headers_middleware))
        .with_state(state)
}

async fn openapi_json() -> impl IntoResponse {
    (StatusCode::OK, Json(ApiDoc::openapi()))
}

async fn docs_ui() -> Html<&'static str> {
    Html(
        r#"<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Axum Company API — OpenAPI Docs</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 960px; margin: 32px auto; padding: 0 16px; background: #0f172a; color: #e2e8f0; }
    h1 { color: #38bdf8; margin-bottom: 4px; }
    .meta { color: #94a3b8; margin-bottom: 24px; }
    .ep { background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 12px 16px; margin-bottom: 10px; }
    .m { display: inline-block; min-width: 68px; text-align: center; font-weight: 700; font-size: 12px; padding: 3px 8px; border-radius: 4px; margin-right: 10px; }
    .get { background: #0284c7; } .post { background: #16a34a; } .put { background: #d97706; } .patch { background: #9333ea; } .delete { background: #dc2626; }
    code { color: #f8fafc; font-weight: 600; }
    .desc { color: #cbd5e1; margin-top: 6px; font-size: 14px; }
  </style>
</head>
<body>
  <h1>Axum Company Management API</h1>
  <div class="meta">Spesifikasi JSON: <a href="/api-docs/openapi.json" style="color:#38bdf8">/api-docs/openapi.json</a></div>
  <div id="list">Memuat spesifikasi OpenAPI...</div>
  <script>
    fetch('/api-docs/openapi.json').then(r => r.json()).then(spec => {
      const root = document.getElementById('list');
      root.innerHTML = '';
      for (const [path, ops] of Object.entries(spec.paths || {})) {
        for (const [method, info] of Object.entries(ops)) {
          const el = document.createElement('div');
          el.className = 'ep';
          el.innerHTML = '<span class="m ' + method + '">' + method.toUpperCase() + '</span><code>' + path + '</code><div class="desc">' + (info.summary || info.description || '') + '</div>';
          root.appendChild(el);
        }
      }
    });
  </script>
</body>
</html>"#,
    )
}

async fn not_found_handler() -> AppError {
    AppError::NotFound("Endpoint tidak ditemukan".to_string())
}
