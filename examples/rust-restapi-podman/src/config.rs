//! Konfigurasi aplikasi.
//!
//! Semua nilai berasal dari environment variable sehingga konfigurasi
//! development, test, dan produksi dipisahkan tanpa mengubah kode.

use anyhow::{bail, Context, Result};
use serde::Deserialize;
use std::net::SocketAddr;
use std::time::Duration;

#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub app_env: String,
    pub app_host: String,
    pub app_port: u16,
    pub database_url: String,
    pub jwt_secret: String,
    pub jwt_access_ttl_seconds: u64,
    pub jwt_refresh_ttl_seconds: u64,
    pub cors_origins: Vec<String>,
    pub body_limit_bytes: usize,
    pub request_timeout_seconds: u64,
    /// Jumlah percobaan login maksimal per jendela waktu.
    pub login_rate_max: u32,
    /// Panjang jendela rate limit login, dalam detik.
    pub login_rate_window_seconds: u64,
}

impl Config {
    /// Baca konfigurasi dari environment variable (dan `.env` bila ada).
    pub fn from_env() -> Result<Self> {
        // dotenvy menelan error "file not found" — itu wajar saat memakai env container.
        let _ = dotenvy::dotenv();

        let cors_origins = std::env::var("CORS_ORIGINS")
            .unwrap_or_else(|_| "http://localhost:3000,http://localhost:5173".into())
            .split(',')
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string)
            .collect();

        let cfg = Config {
            app_env: std::env::var("APP_ENV").unwrap_or_else(|_| "development".into()),
            app_host: std::env::var("APP_HOST").unwrap_or_else(|_| "0.0.0.0".into()),
            app_port: parse("APP_PORT", "8080")?,
            database_url: std::env::var("DATABASE_URL")
                .context("DATABASE_URL belum diset (salin .env.example menjadi .env)")?,
            jwt_secret: std::env::var("JWT_SECRET")
                .context("JWT_SECRET belum diset")?,
            jwt_access_ttl_seconds: parse("JWT_ACCESS_TTL_SECONDS", "900")?,
            jwt_refresh_ttl_seconds: parse("JWT_REFRESH_TTL_SECONDS", "604800")?,
            cors_origins,
            body_limit_bytes: parse("BODY_LIMIT_BYTES", "2097152")?,
            request_timeout_seconds: parse("REQUEST_TIMEOUT_SECONDS", "30")?,
            login_rate_max: parse("LOGIN_RATE_MAX", "5")?,
            login_rate_window_seconds: parse("LOGIN_RATE_WINDOW_SECONDS", "60")?,
        };

        cfg.validate()?;
        Ok(cfg)
    }

    fn validate(&self) -> Result<()> {
        if self.jwt_secret.len() < 32 {
            bail!(
                "JWT_SECRET terlalu pendek ({} karakter). Pakai minimal 32 karakter, \
                 misalnya: openssl rand -base64 48",
                self.jwt_secret.len()
            );
        }
        if self.is_production() && self.jwt_secret.starts_with("ganti") {
            bail!("JWT_SECRET masih nilai bawaan — ganti sebelum production.");
        }
        Ok(())
    }

    pub fn is_production(&self) -> bool {
        self.app_env.eq_ignore_ascii_case("production")
    }

    pub fn socket_addr(&self) -> Result<SocketAddr> {
        let addr = format!("{}:{}", self.app_host, self.app_port);
        addr.parse()
            .with_context(|| format!("APP_HOST/APP_PORT tidak valid: {addr}"))
    }

    pub fn access_ttl(&self) -> Duration {
        Duration::from_secs(self.jwt_access_ttl_seconds)
    }

    pub fn refresh_ttl(&self) -> Duration {
        Duration::from_secs(self.jwt_refresh_ttl_seconds)
    }
}

fn parse<T: std::str::FromStr>(key: &str, default: &str) -> Result<T> {
    let raw = std::env::var(key).unwrap_or_else(|_| default.to_string());
    raw.parse().map_err(|_| {
        anyhow::anyhow!("Nilai environment {key}={raw:?} tidak valid")
    })
}
