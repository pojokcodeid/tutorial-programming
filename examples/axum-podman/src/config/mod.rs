use anyhow::{Context, Result};
use std::net::SocketAddr;

#[derive(Debug, Clone)]
pub struct AppConfig {
    pub app_env: String,
    pub host: String,
    pub port: u16,
    pub database_url: String,
    pub db_max_connections: u32,
    pub db_acquire_timeout_secs: u64,
    pub jwt_secret: String,
    pub jwt_access_ttl_secs: i64,
    pub jwt_refresh_ttl_secs: i64,
    pub cors_origins: Vec<String>,
    pub body_limit_bytes: usize,
    pub request_timeout_secs: u64,
    pub rate_limit_per_minute: usize,
}

impl AppConfig {
    pub fn from_env() -> Result<Self> {
        dotenvy::dotenv().ok();

        let app_env = env_or("APP_ENV", "development");
        let host = env_or("APP_HOST", "0.0.0.0");
        let port = env_or("APP_PORT", "8080")
            .parse::<u16>()
            .context("APP_PORT harus berupa angka port valid (0-65535)")?;

        let database_url = std::env::var("DATABASE_URL")
            .unwrap_or_else(|_| "mysql://root:root-local@127.0.0.1:3306/axum_company".to_string());

        let db_max_connections = env_or("DB_MAX_CONNECTIONS", "15")
            .parse::<u32>()
            .context("DB_MAX_CONNECTIONS harus berupa angka")?;

        let db_acquire_timeout_secs = env_or("DB_ACQUIRE_TIMEOUT_SECS", "5")
            .parse::<u64>()
            .context("DB_ACQUIRE_TIMEOUT_SECS harus berupa angka")?;

        let jwt_secret = env_or(
            "JWT_SECRET",
            "dev-secret-axum-jangan-pakai-di-produksi-32chars",
        );

        if app_env == "production" && jwt_secret.len() < 32 {
            anyhow::bail!("JWT_SECRET pada lingkungan production minimal 32 karakter");
        }

        let jwt_access_ttl_secs = env_or("JWT_ACCESS_TTL_SECONDS", "900")
            .parse::<i64>()
            .context("JWT_ACCESS_TTL_SECONDS harus berupa angka")?;

        let jwt_refresh_ttl_secs = env_or("JWT_REFRESH_TTL_SECONDS", "604800")
            .parse::<i64>()
            .context("JWT_REFRESH_TTL_SECONDS harus berupa angka")?;

        let cors_origins = env_or("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173")
            .split(',')
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(ToOwned::to_owned)
            .collect();

        let body_limit_bytes = env_or("BODY_LIMIT_BYTES", "2097152")
            .parse::<usize>()
            .context("BODY_LIMIT_BYTES harus berupa angka")?;

        let request_timeout_secs = env_or("REQUEST_TIMEOUT_SECONDS", "30")
            .parse::<u64>()
            .context("REQUEST_TIMEOUT_SECONDS harus berupa angka")?;

        let rate_limit_per_minute = env_or("RATE_LIMIT_PER_MINUTE", "120")
            .parse::<usize>()
            .context("RATE_LIMIT_PER_MINUTE harus berupa angka")?;

        Ok(Self {
            app_env,
            host,
            port,
            database_url,
            db_max_connections,
            db_acquire_timeout_secs,
            jwt_secret,
            jwt_access_ttl_secs,
            jwt_refresh_ttl_secs,
            cors_origins,
            body_limit_bytes,
            request_timeout_secs,
            rate_limit_per_minute,
        })
    }

    pub fn is_production(&self) -> bool {
        self.app_env.eq_ignore_ascii_case("production")
    }

    pub fn socket_addr(&self) -> Result<SocketAddr> {
        format!("{}:{}", self.host, self.port)
            .parse::<SocketAddr>()
            .context("Gagal membentuk SocketAddr dari APP_HOST dan APP_PORT")
    }
}

fn env_or(key: &str, default: &str) -> String {
    std::env::var(key)
        .ok()
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| default.to_string())
}
