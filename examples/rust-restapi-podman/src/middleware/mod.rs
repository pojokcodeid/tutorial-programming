//! Middleware aplikasi.
//!
//! - [`auth`] berisi extractor yang memverifikasi JWT sebelum handler jalan.
//! - Request ID & tracing ditambahkan dengan layer `tower-http` di `main.rs`.

pub mod auth;
pub mod client_ip;
