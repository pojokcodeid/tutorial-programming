//! Seluruh fitur aplikasi dipisah per modul.
//!
//! Setiap modul bertanggung jawab atas satu domain (users, products,
//! orders, ...) sehingga perubahan di satu domain tidak merembet ke lainnya.

pub mod auth;
pub mod categories;
pub mod health;
pub mod inventory;
pub mod orders;
pub mod products;
pub mod reports;
pub mod users;
