//! Hash password dengan Argon2.
//!
//! Password TIDAK pernah disimpan maupun dikirim dalam bentuk terang —
//! hanya hash + salt. Argon2 memilih parameter secara default yang sudah
//! memadai untuk kasus belajar.

use crate::error::AppError;
use argon2::password_hash::{PasswordHash, PasswordHasher, PasswordVerifier, SaltString};
use argon2::Argon2;

/// Buat hash baru untuk password mentah.
pub fn hash_password(raw: &str) -> Result<String, AppError> {
    let salt = SaltString::generate(&mut argon2::password_hash::rand_core::OsRng);
    let hash = Argon2::default()
        .hash_password(raw.as_bytes(), &salt)
        .map_err(|e| AppError::Other(anyhow::anyhow!("Gagal hash password: {e}")))?
        .to_string();
    Ok(hash)
}

/// Bandingkan password mentah dengan hash tersimpan.
///
/// Mengembalikan `false` bila hash tersimpan rusak — jangan sampai
/// server error hanya karena satu baris data korup.
pub fn verify_password(raw: &str, hash: &str) -> bool {
    PasswordHash::new(hash)
        .map(|parsed| Argon2::default().verify_password(raw.as_bytes(), &parsed).is_ok())
        .unwrap_or(false)
}
