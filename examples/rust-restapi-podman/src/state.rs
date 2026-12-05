//! State aplikasi yang dibagikan ke semua handler.
//!
//! Pola Axum: objek yang butuh lifetime panjang (pool, konfigurasi) disimpan
//! di `State` sekali saat router dibangun, lalu di-clone murah di tiap request.

use crate::config::Config;
use sqlx::MySqlPool;
use std::sync::Arc;

#[derive(Debug, Clone)]
pub struct AppState {
    pub config: Arc<Config>,
    pub pool: MySqlPool,
}

impl AppState {
    pub fn new(config: Config, pool: MySqlPool) -> Self {
        Self {
            config: Arc::new(config),
            pool,
        }
    }
}

/// Identitas hasil verifikasi token — bukan "sesi di server".
#[derive(Debug, Clone)]
pub struct CurrentUser {
    pub id: u64,
    pub role: String,
    pub email: String,
}

impl CurrentUser {
    pub fn is_admin(&self) -> bool {
        self.role == "admin"
    }
}
