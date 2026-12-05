//! Fase 6 — Middleware & Ekosistem Tower
//! Jalankan: cargo run --example fase06_middleware

use axum::{
    extract::Request,
    http::{HeaderName, HeaderValue, StatusCode},
    middleware::{self, Next},
    response::Response,
    routing::get,
    Router,
};
use std::time::{Duration, Instant};
use tokio::net::TcpListener;
use tower_http::cors::CorsLayer;
use tower_http::limit::RequestBodyLimitLayer;
use tower_http::request_id::{MakeRequestUuid, PropagateRequestIdLayer, SetRequestIdLayer};
use tower_http::timeout::TimeoutLayer;
use tower_http::trace::TraceLayer;

async fn timing_middleware(req: Request, next: Next) -> Response {
    let start = Instant::now();
    let mut res = next.run(req).await;
    let ms = start.elapsed().as_millis().to_string();
    if let Ok(val) = HeaderValue::from_str(&ms) {
        res.headers_mut().insert("x-response-time-ms", val);
    }
    res
}

async fn ping() -> &'static str {
    "pong"
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();
    let req_id = HeaderName::from_static("x-request-id");

    let app = Router::new()
        .route("/ping", get(ping))
        .layer(middleware::from_fn(timing_middleware))
        .layer(TraceLayer::new_for_http())
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(10),
        ))
        .layer(RequestBodyLimitLayer::new(1024 * 1024))
        .layer(CorsLayer::permissive())
        .layer(PropagateRequestIdLayer::new(req_id.clone()))
        .layer(SetRequestIdLayer::new(req_id, MakeRequestUuid));

    let listener = TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("Fase 6 middleware berjalan di http://0.0.0.0:3000");
    axum::serve(listener, app).await.unwrap();
}
