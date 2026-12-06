//! Titik masuk biner: konfigurasi, database, migration, lalu server.

use anyhow::{Context, Result};
use rust_restapi_podman::config::Config;
use rust_restapi_podman::state::AppState;
use rust_restapi_podman::{build_router, database};
use std::time::Duration;
use tokio::net::TcpListener;
use tower_http::cors::{AllowOrigin, CorsLayer};
use tower_http::request_id::{MakeRequestUuid, PropagateRequestIdLayer, SetRequestIdLayer};
use tower_http::timeout::TimeoutLayer;
use tower_http::trace::TraceLayer;
use tracing_subscriber::EnvFilter;

#[tokio::main]
async fn main() -> Result<()> {
    let cfg = Config::from_env()?;
    init_tracing(&cfg);

    tracing::info!(env = %cfg.app_env, "menyalakan REST API Rust");

    // Database: buat bila belum ada (dev), lalu jalankan migration.
    if !cfg.is_production() {
        database::ensure_database(&cfg).await?;
    }
    let pool = database::connect(&cfg).await?;
    database::migrate(&pool).await?;

    let state = AppState::new(cfg.clone(), pool);
    rust_restapi_podman::modules::auth::seed_admin(&state.pool)
        .await
        .context("Gagal menyiapkan akun admin")?;

    let app = build_router(state)
        .layer(
            TraceLayer::new_for_http()
                .make_span_with(
                    tower_http::trace::DefaultMakeSpan::new().include_headers(true),
                )
                .on_response(
                    tower_http::trace::DefaultOnResponse::new().include_headers(true),
                ),
        )
        .layer(TimeoutLayer::with_status_code(
            axum::http::StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(cfg.request_timeout_seconds),
        ))
        .layer(axum::extract::DefaultBodyLimit::max(cfg.body_limit_bytes))
        .layer(cors_layer(&cfg))
        .layer(PropagateRequestIdLayer::new(
            axum::http::HeaderName::from_static("x-request-id"),
        ))
        .layer(SetRequestIdLayer::new(
            axum::http::HeaderName::from_static("x-request-id"),
            MakeRequestUuid,
        ));

    let addr = cfg.socket_addr()?;
    let listener = TcpListener::bind(addr)
        .await
        .with_context(|| format!("Gagal bind ke {addr}"))?;
    tracing::info!(addr = %addr, "server berjalan — tekan Ctrl+C untuk berhenti");

    axum::serve(
        listener,
        // into_make_service_with_connect_info memasang `ConnectInfo<SocketAddr>`
        // ke setiap request — dipakai extractor `ClientIp` untuk rate limiting.
        app.into_make_service_with_connect_info::<std::net::SocketAddr>(),
    )
    .with_graceful_shutdown(shutdown_signal())
    .await
    .context("Server berhenti dengan galat")?;

    tracing::info!("server berhenti dengan rapi");
    Ok(())
}

fn cors_layer(cfg: &Config) -> CorsLayer {
    use axum::http::{header, HeaderValue, Method};

    let origins: Vec<HeaderValue> = cfg
        .cors_origins
        .iter()
        .filter_map(|o| o.parse().ok())
        .collect();

    if origins.is_empty() {
        return CorsLayer::new().allow_origin(AllowOrigin::any());
    }

    CorsLayer::new()
        .allow_origin(origins)
        .allow_methods([
            Method::GET,
            Method::POST,
            Method::PUT,
            Method::PATCH,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([
            header::AUTHORIZATION,
            header::CONTENT_TYPE,
            header::ACCEPT,
            header::HeaderName::from_static("x-request-id"),
        ])
}

fn init_tracing(cfg: &Config) {
    let filter = EnvFilter::try_from_default_env()
        .unwrap_or_else(|_| EnvFilter::new("info,tower_http=info,sqlx=warn"));

    if cfg.is_production() {
        tracing_subscriber::fmt()
            .json()
            .with_env_filter(filter)
            .with_current_span(true)
            .with_span_list(true)
            .init();
    } else {
        tracing_subscriber::fmt()
            .with_env_filter(filter)
            .with_target(false)
            .init();
    }
}

/// Tangani Ctrl+C (SIGINT) dan permintaan berhenti dari orkestrator (SIGTERM)
/// lalu biarkan request yang sedang berjalan menyelesaikan dirinya.
async fn shutdown_signal() {
    let ctrl_c = async {
        tokio::signal::ctrl_c()
            .await
            .expect("gagal memasang handler Ctrl+C");
    };

    #[cfg(unix)]
    let terminate = async {
        tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate())
            .expect("gagal memasang handler SIGTERM")
            .recv()
            .await;
    };

    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        _ = ctrl_c => {},
        _ = terminate => {},
    }
    tracing::info!("sinyal shutdown diterima");
}
