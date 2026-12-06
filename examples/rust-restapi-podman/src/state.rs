//! State aplikasi yang dibagikan ke semua handler.
//!
//! Pola Axum: objek yang butuh lifetime panjang (pool, konfigurasi) disimpan
//! di `State` sekali saat router dibangun, lalu di-clone murah di tiap request.

use crate::config::Config;
use crate::limiter::LoginLimiter;
use sqlx::MySqlPool;
use std::sync::Arc;

#[derive(Debug, Clone)]
pub struct AppState {
    pub config: Arc<Config>,
    pub pool: MySqlPool,
    /// Dibagikan ke semua handler supaya hitungan login menumpuk
    /// di satu tempat, bukan per-request.
    pub limiter: Arc<LoginLimiter>,
}

impl AppState {
    pub fn new(config: Config, pool: MySqlPool) -> Self {
        Self {
            config: Arc::new(config),
            pool,
            limiter: Arc::new(LoginLimiter::new()),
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
