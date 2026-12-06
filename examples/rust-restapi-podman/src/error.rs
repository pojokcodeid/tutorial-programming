//! Satu tipe error untuk seluruh aplikasi, dipetakan ke status HTTP
//! di [`impl IntoResponse`](crate::error::AppError::into_response).
//!
//! Prinsipnya: detail teknis (SQL, stack trace, kredensial) TIDAK pernah
//! sampai ke klien — hanya dicatat di log server.

use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::Json;
use serde_json::json;
use std::collections::HashMap;

#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("{0}")]
    BadRequest(String),

    #[error("Validasi gagal")]
    Validation(HashMap<String, Vec<String>>),

    #[error("Terlalu banyak percobaan — coba lagi nanti")]
    RateLimited,

    #[error("{0}")]
    Unauthorized(String),

    #[error("Akses ditolak untuk role ini")]
    Forbidden,

    #[error("{0} tidak ditemukan")]
    NotFound(String),

    #[error("{0}")]
    Conflict(String),

    #[error("Permintaan terlalu besar atau formatnya salah")]
    Unprocessable(String),

    #[error(transparent)]
    Database(#[from] sqlx::Error),

    #[error(transparent)]
    Other(#[from] anyhow::Error),
}

pub type AppResult<T> = Result<T, AppError>;

impl AppError {
    pub fn status(&self) -> StatusCode {
        match self {
            // Validasi = permintaan tidak memenuhi aturan → 400, bukan 422.
            AppError::BadRequest(_) | AppError::Validation(_) => StatusCode::BAD_REQUEST,
            AppError::RateLimited => StatusCode::TOO_MANY_REQUESTS,
            AppError::Unauthorized(_) => StatusCode::UNAUTHORIZED,
            AppError::Forbidden => StatusCode::FORBIDDEN,
            AppError::NotFound(_) => StatusCode::NOT_FOUND,
            AppError::Conflict(_) => StatusCode::CONFLICT,
            AppError::Unprocessable(_) => StatusCode::BAD_REQUEST,
            AppError::Database(sqlx::Error::RowNotFound) => StatusCode::NOT_FOUND,
            AppError::Database(sqlx::Error::Database(db))
                if db.message().contains("Duplicate entry") =>
            {
                StatusCode::CONFLICT
            }
            // Galat database lain (koneksi putus, syntax, dsb.) → 500.
            AppError::Database(_) | AppError::Other(_) => StatusCode::INTERNAL_SERVER_ERROR,
        }
    }

    /// Pesan yang AMAN ditampilkan ke klien.
    pub fn public_message(&self) -> String {
        match self {
            AppError::Database(_) | AppError::Other(_) => {
                "Terjadi kesalahan pada server. Coba lagi nanti.".into()
            }
            other => other.to_string(),
        }
    }

    fn public_errors(&self) -> Option<HashMap<String, Vec<String>>> {
        match self {
            AppError::Validation(map) => Some(map.clone()),
            _ => None,
        }
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let status = self.status();
        // Detail internal hanya masuk log, bukan respons.
        if status.is_server_error() {
            tracing::error!(error = %self, "internal error");
        } else {
            tracing::debug!(error = %self, status = %status, "request rejected");
        }

        let mut body = json!({
            "success": false,
            "message": self.public_message(),
        });
        if let Some(errors) = self.public_errors() {
            body["errors"] = serde_json::to_value(errors).unwrap_or_else(|_| json!({}));
        }

        (status, Json(body)).into_response()
    }
}

// Contoh pemakaian di handler:
//   let user = repo::find(id)
//       .await?
//       .ok_or_else(|| AppError::NotFound("User".into()))?;
