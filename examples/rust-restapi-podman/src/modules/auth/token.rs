//! Penerbitan & verifikasi JWT (HS256).
//!
//! Dua tipe klaim dipakai dengan `typ` berbeda sehingga access token
//! tidak bisa disalahgunakan sebagai refresh token (dan sebaliknya).

use crate::error::AppError;
use jsonwebtoken::{
    decode, encode, get_current_timestamp, Algorithm, DecodingKey, EncodingKey, Header, Validation,
};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Claims {
    /// ID user.
    pub sub: u64,
    pub email: String,
    pub role: String,
    /// "access" atau "refresh".
    pub typ: String,
    /// ID unik token — dipakai untuk mencabut.
    pub jti: String,
    pub iat: u64,
    pub exp: u64,
}

impl Claims {
    pub fn is_access(&self) -> bool {
        self.typ == "access"
    }

    pub fn is_refresh(&self) -> bool {
        self.typ == "refresh"
    }
}

fn key(secret: &str) -> EncodingKey {
    EncodingKey::from_secret(secret.as_bytes())
}

/// Terbitkan token baru. `ttl` dalam detik.
pub fn issue(
    secret: &str,
    sub: u64,
    email: &str,
    role: &str,
    typ: &str,
    ttl_seconds: u64,
) -> Result<(String, Claims), AppError> {
    let now = get_current_timestamp();
    let claims = Claims {
        sub,
        email: email.to_string(),
        role: role.to_string(),
        typ: typ.to_string(),
        jti: Uuid::new_v4().to_string(),
        iat: now,
        exp: now + ttl_seconds,
    };
    let token = encode(&Header::new(Algorithm::HS256), &claims, &key(secret))
        .map_err(|e| AppError::Other(anyhow::anyhow!("Gagal membuat token: {e}")))?;
    Ok((token, claims))
}

/// Verifikasi token. Gagal → 401 (termasuk kadaluarsa & salah algoritma).
pub fn verify(secret: &str, token: &str, expected_typ: &str) -> Result<Claims, AppError> {
    let mut validation = Validation::new(Algorithm::HS256);
    // Algoritma di-header harus HS256 — tolak "alg: none" dan HS384/512.
    validation.algorithms = vec![Algorithm::HS256];
    // Hanya `exp` yang wajib dicek di sini. Klaim `sub` memang ikut wajib
    // ada, tetapi sudah dijamin oleh derive `Deserialize` pada `Claims`
    // (field-nya bukan `Option`), jadi tidak perlu diminta dua kali.
    // Catatan: jsonwebtoken mengecek `sub` sebagai string, sedangkan contoh
    // ini menyimpannya sebagai angka — itulah alasan `sub` tidak dimasukkan.
    validation.set_required_spec_claims(&["exp"]);

    let data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &validation,
    )
    .map_err(|e| {
        tracing::warn!(error = %e, "token ditolak");
        AppError::Unauthorized("Token tidak valid atau sudah kedaluwarsa".into())
    })?;

    if data.claims.typ != expected_typ {
        return Err(AppError::Unauthorized("Jenis token salah".into()));
    }
    Ok(data.claims)
}

/// Hash SHA-256 untuk menyimpan refresh token di database.
/// Bila database bocor, hash ini tidak bisa dibalikkan jadi token.
pub fn hash_token(token: &str) -> String {
    use sha2::{Digest, Sha256};
    let digest = Sha256::digest(token.as_bytes());
    hex::encode(digest)
}
