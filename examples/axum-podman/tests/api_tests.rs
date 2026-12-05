use axum::{
    body::Body,
    http::{header, Request, StatusCode},
};
use axum_podman::app::state::AppState;
use axum_podman::config::AppConfig;
use axum_podman::routes::build_router;
use axum_podman::services::auth::AccessClaims;
use chrono::{Duration, Utc};
use http_body_util::BodyExt;
use jsonwebtoken::{encode, EncodingKey, Header};
use serde_json::Value;
use sqlx::mysql::MySqlPoolOptions;
use tower::ServiceExt;

fn test_config(rate_limit: usize) -> AppConfig {
    AppConfig {
        app_env: "test".to_string(),
        host: "127.0.0.1".to_string(),
        port: 0,
        database_url: "mysql://root:root-local@127.0.0.1:3306/axum_company_test".to_string(),
        db_max_connections: 2,
        db_acquire_timeout_secs: 2,
        jwt_secret: "test-secret-axum-minimum-32-chars-long".to_string(),
        jwt_access_ttl_secs: 900,
        jwt_refresh_ttl_secs: 604800,
        cors_origins: vec!["http://localhost:3000".to_string()],
        body_limit_bytes: 1024 * 1024,
        request_timeout_secs: 10,
        rate_limit_per_minute: rate_limit,
    }
}

fn test_app(rate_limit: usize) -> (axum::Router, AppConfig) {
    let cfg = test_config(rate_limit);
    let pool = MySqlPoolOptions::new()
        .max_connections(1)
        .connect_lazy(&cfg.database_url)
        .expect("connect_lazy harus berhasil membangun pool lazy");
    let state = AppState::new(cfg.clone(), pool);
    (build_router(state), cfg)
}

async fn json_body(res: axum::response::Response) -> Value {
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    serde_json::from_slice(&bytes).unwrap()
}

fn make_jwt(cfg: &AppConfig, id: u64, role: &str) -> String {
    let now = Utc::now();
    let claims = AccessClaims {
        sub: id,
        email: format!("{role}@axum.local"),
        role: role.to_string(),
        exp: (now + Duration::minutes(15)).timestamp() as usize,
        iat: now.timestamp() as usize,
    };
    encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(cfg.jwt_secret.as_bytes()),
    )
    .unwrap()
}

#[tokio::test]
async fn root_and_health_return_ok_with_security_headers() {
    let (app, _) = test_app(100);

    let res = app
        .clone()
        .oneshot(Request::builder().uri("/health").body(Body::empty()).unwrap())
        .await
        .unwrap();

    assert_eq!(res.status(), StatusCode::OK);
    assert_eq!(
        res.headers().get("x-content-type-options").unwrap(),
        "nosniff"
    );
    assert_eq!(res.headers().get("x-frame-options").unwrap(), "DENY");

    let body = json_body(res).await;
    assert_eq!(body["status"], "ok");
}

#[tokio::test]
async fn unknown_route_uses_json_fallback_404() {
    let (app, _) = test_app(100);

    let res = app
        .oneshot(
            Request::builder()
                .uri("/api/v1/tidak-ada")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(res.status(), StatusCode::NOT_FOUND);
    let body = json_body(res).await;
    assert_eq!(body["success"], false);
}

#[tokio::test]
async fn register_validation_returns_consistent_422_json() {
    let (app, _) = test_app(100);

    let req = Request::builder()
        .method("POST")
        .uri("/api/v1/auth/register")
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(
            r#"{"name":"A","email":"bukan-email","password":"123"}"#,
        ))
        .unwrap();

    let res = app.oneshot(req).await.unwrap();
    assert_eq!(res.status(), StatusCode::UNPROCESSABLE_ENTITY);

    let body = json_body(res).await;
    assert_eq!(body["success"], false);
    assert_eq!(body["message"], "Validation failed");
    assert!(body["errors"]["email"].is_array());
    assert!(body["errors"]["password"].is_array());
    assert!(body["errors"]["name"].is_array());
}

#[tokio::test]
async fn admin_users_endpoint_enforces_auth_and_rbac() {
    let (app, cfg) = test_app(100);

    // 1. Tanpa token -> 401
    let unauth = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/v1/users")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(unauth.status(), StatusCode::UNAUTHORIZED);

    // 2. Token role "staff" -> 403 Forbidden
    let staff_token = make_jwt(&cfg, 2, "staff");
    let forbidden = app
        .oneshot(
            Request::builder()
                .uri("/api/v1/users")
                .header(header::AUTHORIZATION, format!("Bearer {staff_token}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(forbidden.status(), StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn openapi_spec_and_docs_ui_are_served() {
    let (app, _) = test_app(100);

    let spec_res = app
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api-docs/openapi.json")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(spec_res.status(), StatusCode::OK);
    let spec = json_body(spec_res).await;
    assert!(spec["paths"]["/api/v1/products"].is_object());
    assert!(spec["paths"]["/api/v1/auth/login"].is_object());
    assert!(spec["components"]["securitySchemes"]["bearer_auth"].is_object());

    let ui_res = app
        .oneshot(Request::builder().uri("/docs").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(ui_res.status(), StatusCode::OK);
}

#[tokio::test]
async fn rate_limiter_blocks_excess_requests() {
    let (app, _) = test_app(2);

    for _ in 0..2 {
        let res = app
            .clone()
            .oneshot(Request::builder().uri("/health").body(Body::empty()).unwrap())
            .await
            .unwrap();
        assert_eq!(res.status(), StatusCode::OK);
    }

    let blocked = app
        .oneshot(Request::builder().uri("/health").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(blocked.status(), StatusCode::TOO_MANY_REQUESTS);
}
