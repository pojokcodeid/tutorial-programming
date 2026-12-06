//! Integration test: kirim request sungguhan ke router Axum tanpa
//! menjalankan server HTTP (memakai `tower::ServiceExt::oneshot`).
//!
//! Jalankan dengan:
//!   podman compose up -d db
//!   cargo test --test api_test
//!
//! Bila database tidak tersedia, tes dilewati dengan pesan singkat
//! agar `cargo test` tetap bisa dijalankan di mesin mana pun.

use axum::body::{to_bytes, Body};
use axum::http::{header, Method, Request, StatusCode};
use rust_restapi_podman::config::Config;
use rust_restapi_podman::state::AppState;
use rust_restapi_podman::{build_router, database};
use serde_json::{json, Value};

fn test_config(database_url: String) -> Config {
    Config {
        app_env: "test".into(),
        app_host: "127.0.0.1".into(),
        app_port: 0,
        database_url,
        // Sengaja panjang — validasi Config menolak secret pendek.
        jwt_secret: "rahasia-untuk-integration-test-panjang-1234567890".into(),
        jwt_access_ttl_seconds: 900,
        jwt_refresh_ttl_seconds: 60_480,
        cors_origins: vec!["http://localhost:3000".into()],
        body_limit_bytes: 2_097_152,
        request_timeout_seconds: 30,
        // Kuota besar supaya test yang berjalan paralel tidak saling
        // mengunci kuota login.
        login_rate_max: 1_000,
        login_rate_window_seconds: 60,
    }
}

/// Siapkan router; `None` bila database tidak bisa dihubungi.
async fn app() -> Option<axum::Router> {
    // Aktifkan log agar kegagalan verifikasi token dsb. terlihat di output test.
    let _ = tracing_subscriber::fmt()
        .with_env_filter("warn")
        .try_init();

    let url = std::env::var("DATABASE_URL").unwrap_or_else(|_| {
        "mysql://root:root-local@127.0.0.1:3306/rustapi_app".into()
    });

    let cfg = test_config(url);
    let pool = match database::connect(&cfg).await {
        Ok(pool) => pool,
        Err(err) => {
            eprintln!("TES DILEWATI — database tidak tersedia: {err:#}");
            return None;
        }
    };

    if let Err(err) = database::migrate(&pool).await {
        eprintln!("TES DILEWATI — migration gagal: {err:#}");
        return None;
    }
    let state = AppState::new(cfg, pool);
    let _ = rust_restapi_podman::modules::auth::seed_admin(&state.pool).await;
    Some(build_router(state))
}

fn req(method: Method, uri: &str, body: Option<Value>, token: Option<&str>) -> Request<Body> {
    let mut builder = Request::builder().method(method).uri(uri);
    if let Some(headers) = builder.headers_mut() {
        headers.insert(header::CONTENT_TYPE, "application/json".parse().unwrap());
        if let Some(t) = token {
            headers.insert(
                header::AUTHORIZATION,
                format!("Bearer {t}").parse().unwrap(),
            );
        }
    }
    builder
        .body(match body {
            Some(v) => Body::from(v.to_string()),
            None => Body::empty(),
        })
        .expect("permintaan tidak valid")
}

async fn send(app: &axum::Router, request: Request<Body>) -> (StatusCode, Value) {
    use tower::ServiceExt;

    let response = app.clone().oneshot(request).await.expect("router error");
    let status = response.status();
    let bytes = to_bytes(response.into_body(), usize::MAX)
        .await
        .unwrap_or_default();
    let value = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
    (status, value)
}

async fn admin_token(app: &axum::Router) -> String {
    let (status, body) = send(
        app,
        req(
            Method::POST,
            "/api/auth/login",
            Some(json!({"email": "admin@example.com", "password": "admin12345"})),
            None,
        ),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "login admin gagal: {body}");
    // Login sengaja membalas langsung `AuthResponse` (bukan envelope `data`)
    // agar client cukup mengambil satu field untuk mulai memakai token.
    body["access_token"]
        .as_str()
        .expect("access_token tidak ada")
        .to_string()
}

#[tokio::test]
async fn health_dan_ready_menjawab_200() {
    let Some(app) = app().await else { return };

    let (status, body) = send(&app, req(Method::GET, "/api/health", None, None)).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["status"], json!("ok"), "health harus membalas status ok");

    let (status, body) = send(&app, req(Method::GET, "/api/ready", None, None)).await;
    assert_eq!(status, StatusCode::OK, "readiness harus lulus bila DB hidup");
    assert_eq!(body["database"], json!("up"));
}

#[tokio::test]
async fn endpoint_terlindungi_menolak_tanpa_token() {
    let Some(app) = app().await else { return };

    for uri in ["/api/products", "/api/orders", "/api/reports/sales"] {
        let (status, body) = send(&app, req(Method::GET, uri, None, None)).await;
        assert_eq!(status, StatusCode::UNAUTHORIZED, "{uri} seharusnya 401");
        assert_eq!(body["success"], json!(false));
    }
}

#[tokio::test]
async fn login_admin_lalu_membuka_endpoint_admin() {
    let Some(app) = app().await else { return };

    let token = admin_token(&app).await;

    let (status, body) = send(
        &app,
        req(Method::GET, "/api/users", None, Some(&token)),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "daftar user gagal: {body}");
    assert_eq!(body["success"], json!(true));
    assert!(body["data"].as_array().is_some(), "data harus berupa array");
}

#[tokio::test]
async fn login_dengan_password_salah_ditolak() {
    let Some(app) = app().await else { return };

    let (status, body) = send(
        &app,
        req(
            Method::POST,
            "/api/auth/login",
            Some(json!({"email": "admin@example.com", "password": "salah"})),
            None,
        ),
    )
    .await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
    assert_eq!(body["success"], json!(false));
}

#[tokio::test]
async fn produk_tidak_ada_mengembalikan_404() {
    let Some(app) = app().await else { return };
    let token = admin_token(&app).await;

    let (status, _) = send(
        &app,
        req(Method::GET, "/api/products/999999999", None, Some(&token)),
    )
    .await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn validasi_gagal_mengembalikan_400_dan_daftar_error() {
    let Some(app) = app().await else { return };
    let token = admin_token(&app).await;

    let (status, body) = send(
        &app,
        req(
            Method::POST,
            "/api/products",
            Some(json!({"category_id": 0, "name": "", "price": -1})),
            Some(&token),
        ),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST);
    assert_eq!(body["success"], json!(false));
    assert!(body["errors"].is_object(), "field error wajib diisi");
}

#[tokio::test]
async fn route_tidak_dikenal_mengembalikan_404_json() {
    let Some(app) = app().await else { return };

    let (status, body) = send(&app, req(Method::GET, "/api/tidak-ada", None, None)).await;
    assert_eq!(status, StatusCode::NOT_FOUND);
    assert_eq!(body["success"], json!(false));
}
