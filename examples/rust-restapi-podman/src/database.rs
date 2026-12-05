//! Koneksi database dan migration.
//!
//! Migration di-embed ke dalam biner lewat [`sqlx::migrate!`] sehingga
//! container produksi tidak perlu menyimpan folder `migrations/`.

use crate::config::Config;
use anyhow::{Context, Result};
use sqlx::mysql::{MySqlConnectOptions, MySqlPoolOptions};
use sqlx::migrate::MigrateDatabase;
use sqlx::{MySql, MySqlPool};
use std::str::FromStr;
use std::time::Duration;

/// Bangun connection pool. Dipanggil sekali saat startup.
pub async fn connect(cfg: &Config) -> Result<MySqlPool> {
    let options = MySqlConnectOptions::from_str(&cfg.database_url)
        .context("DATABASE_URL tidak valid (format: mysql://user:pass@host:port/db)")?;

    let pool = MySqlPoolOptions::new()
        // Koneksi maksimum disesuaikan dengan ukuran MariaDB di container.
        // Terlalu besar justru membuat MariaDB kewalahan.
        .max_connections(10)
        .min_connections(1)
        .acquire_timeout(Duration::from_secs(10))
        .idle_timeout(Duration::from_secs(300))
        .max_lifetime(Duration::from_secs(1800))
        .connect_with(options)
        .await
        .context("Gagal terhubung ke MariaDB — pastikan `podman compose up -d db` sudah jalan")?;

    Ok(pool)
}

/// Buat database bila belum ada (hanya untuk environment development).
pub async fn ensure_database(cfg: &Config) -> Result<()> {
    if !MySql::database_exists(&cfg.database_url).await.unwrap_or(false) {
        MySql::create_database(&cfg.database_url)
            .await
            .context("Gagal membuat database")?;
        tracing::info!("database baru dibuat");
    }
    Ok(())
}

/// Jalankan semua migration yang belum diterapkan.
pub async fn migrate(pool: &MySqlPool) -> Result<()> {
    let migrator = sqlx::migrate!("./migrations");
    migrator
        .run(pool)
        .await
        .context("Migration gagal dijalankan")?;
    tracing::info!("migration terbaru sudah diterapkan");
    Ok(())
}

/// Cek koneksi sekali — dipakai oleh readiness probe.
pub async fn ping(pool: &MySqlPool) -> bool {
    sqlx::query("SELECT 1").execute(pool).await.is_ok()
}
