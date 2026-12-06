//! Extractor untuk membaca alamat IP client.
//!
//! Urutan pembacaan:
//! 1. header `X-Forwarded-For` dari reverse proxy (rantai: client, proxy...),
//! 2. ekstensi `ConnectInfo` yang dipasang oleh
//!    `into_make_service_with_connect_info`,
//! 3. `"unknown"` — dipakai saat test mengirim request langsung ke router
//!    tanpa melewati TCP listener.

use crate::state::AppState;
use axum::extract::{ConnectInfo, FromRequestParts};
use axum::http::request::Parts;
use std::net::SocketAddr;

#[derive(Debug, Clone)]
pub struct ClientIp(pub String);

impl FromRequestParts<AppState> for ClientIp {
    type Rejection = std::convert::Infallible;

    fn from_request_parts(
        parts: &mut Parts,
        _state: &AppState,
    ) -> impl std::future::Future<Output = Result<Self, Self::Rejection>> + Send {
        async move {
            // Nilai pertama adalah IP client asli; sisanya rantai proxy.
            let forwarded = parts
                .headers
                .get("x-forwarded-for")
                .and_then(|v| v.to_str().ok())
                .and_then(|v| v.split(',').next())
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .map(str::to_string);

            let connected = parts
                .extensions
                .get::<ConnectInfo<SocketAddr>>()
                .map(|info| info.0.ip().to_string());

            Ok(ClientIp(
                forwarded
                    .or(connected)
                    .unwrap_or_else(|| "unknown".to_string()),
            ))
        }
    }
}
