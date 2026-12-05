pub mod app;
pub mod config;
pub mod docs;
pub mod dto;
pub mod errors;
pub mod handlers;
pub mod middleware;
pub mod models;
pub mod repositories;
pub mod routes;
pub mod services;

use anyhow::{Context, Result};
use rust_decimal::Decimal;
use sqlx::mysql::MySqlPoolOptions;
use sqlx::MySqlPool;
use std::time::Duration;

use crate::config::AppConfig;
use crate::services::auth::hash_password;

pub async fn connect_db(cfg: &AppConfig) -> Result<MySqlPool> {
    MySqlPoolOptions::new()
        .max_connections(cfg.db_max_connections)
        .acquire_timeout(Duration::from_secs(cfg.db_acquire_timeout_secs))
        .connect(&cfg.database_url)
        .await
        .context("Gagal terhubung ke database MariaDB")
}

pub async fn run_migrations(pool: &MySqlPool) -> Result<()> {
    sqlx::migrate!("./migrations")
        .run(pool)
        .await
        .context("Gagal menjalankan migrasi database")
}

pub async fn seed_initial_data(pool: &MySqlPool) -> Result<()> {
    let admin_exists: Option<(u64,)> =
        sqlx::query_as("SELECT id FROM users WHERE email = 'admin@axum.local'")
            .fetch_optional(pool)
            .await?;

    if admin_exists.is_none() {
        let hash = hash_password("admin12345".to_string()).await?;
        sqlx::query(
            "INSERT INTO users (name, email, password_hash, role, status)
             VALUES (?, ?, ?, 'admin', 'active')",
        )
        .bind("Administrator")
        .bind("admin@axum.local")
        .bind(hash)
        .execute(pool)
        .await?;
    }

    let cat_count: (i64,) = sqlx::query_as("SELECT COUNT(*) FROM categories")
        .fetch_one(pool)
        .await?;

    if cat_count.0 == 0 {
        sqlx::query("INSERT INTO categories (name, slug) VALUES ('Elektronik', 'elektronik'), ('Aksesoris', 'aksesoris')")
            .execute(pool)
            .await?;

        let cat: (u64,) = sqlx::query_as("SELECT id FROM categories WHERE slug = 'elektronik'")
            .fetch_one(pool)
            .await?;

        sqlx::query(
            "INSERT INTO products (sku, name, description, category_id, price, stock, is_active)
             VALUES ('ELK-001', 'Keyboard Mekanikal TKL', 'Switch tactile untuk developer', ?, ?, 25, TRUE),
                    ('ELK-002', 'Monitor 27 Inch IPS', 'Resolusi QHD 144Hz', ?, ?, 12, TRUE)",
        )
        .bind(cat.0)
        .bind(Decimal::new(85000000, 2))
        .bind(cat.0)
        .bind(Decimal::new(345000000, 2))
        .execute(pool)
        .await?;
    }

    Ok(())
}
