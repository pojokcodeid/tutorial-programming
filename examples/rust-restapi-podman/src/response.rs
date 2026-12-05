//! Bentuk respons standar aplikasi.
//!
//! Setiap respons sukses memakai envelope yang sama agar klien cukup
//! memeriksa `success` sekali saja.

use axum::Json;
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct Envelope<T: Serialize> {
    pub success: bool,
    pub message: String,
    pub data: T,
}

#[derive(Debug, Serialize)]
pub struct ListEnvelope<T: Serialize> {
    pub success: bool,
    pub message: String,
    pub data: Vec<T>,
    pub meta: PageMeta,
}

#[derive(Debug, Clone, Serialize)]
pub struct PageMeta {
    pub page: u64,
    pub per_page: u64,
    pub total: u64,
    pub total_pages: u64,
}

pub fn ok<T: Serialize>(message: &str, data: T) -> Json<Envelope<T>> {
    Json(Envelope {
        success: true,
        message: message.to_string(),
        data,
    })
}

pub fn created<T: Serialize>(message: &str, data: T) -> Json<Envelope<T>> {
    ok(message, data)
}

pub fn list<T: Serialize>(
    message: &str,
    data: Vec<T>,
    page: u64,
    per_page: u64,
    total: u64,
) -> Json<ListEnvelope<T>> {
    let total_pages = if per_page == 0 {
        0
    } else {
        (total + per_page - 1) / per_page
    };
    Json(ListEnvelope {
        success: true,
        message: message.to_string(),
        data,
        meta: PageMeta {
            page,
            per_page,
            total,
            total_pages,
        },
    })
}
