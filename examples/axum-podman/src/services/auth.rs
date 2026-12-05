use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};
use chrono::{Duration as ChronoDuration, Utc};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::config::AppConfig;
use crate::dto::auth::{AuthTokensResponse, LoginRequest, RegisterRequest, UserSummary};
use crate::errors::AppError;
use crate::models::user::UserRow;
use crate::repositories::user::UserRepository;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AccessClaims {
    pub sub: u64,
    pub email: String,
    pub role: String,
    pub exp: usize,
    pub iat: usize,
}

#[derive(Clone)]
pub struct AuthService {
    users: UserRepository,
    config: AppConfig,
}

impl AuthService {
    pub fn new(users: UserRepository, config: AppConfig) -> Self {
        Self { users, config }
    }

    pub async fn register(&self, req: RegisterRequest) -> Result<AuthTokensResponse, AppError> {
        let email = req.email.trim().to_lowercase();
        if self.users.find_by_email(&email).await?.is_some() {
            return Err(AppError::Conflict("Email sudah terdaftar".to_string()));
        }

        let password_hash = hash_password(req.password).await?;
        let user = self
            .users
            .create(req.name.trim(), &email, &password_hash, "staff", "active")
            .await?;

        self.issue_tokens(user).await
    }

    pub async fn login(&self, req: LoginRequest) -> Result<AuthTokensResponse, AppError> {
        let email = req.email.trim().to_lowercase();
        let user = self
            .users
            .find_by_email(&email)
            .await?
            .ok_or_else(|| AppError::Unauthorized("Email atau password salah".to_string()))?;

        if user.status != "active" {
            return Err(AppError::Forbidden(
                "Akun tidak aktif atau sedang ditangguhkan".to_string(),
            ));
        }

        let valid = verify_password(req.password, user.password_hash.clone()).await?;
        if !valid {
            return Err(AppError::Unauthorized(
                "Email atau password salah".to_string(),
            ));
        }

        self.issue_tokens(user).await
    }

    pub async fn refresh(&self, raw_refresh: &str) -> Result<AuthTokensResponse, AppError> {
        let token_hash = sha256_hex(raw_refresh.trim());
        let stored = self
            .users
            .find_refresh_token(&token_hash)
            .await?
            .ok_or_else(|| AppError::Unauthorized("Refresh token tidak valid".to_string()))?;

        if stored.revoked_at.is_some() {
            return Err(AppError::Unauthorized(
                "Refresh token sudah dicabut".to_string(),
            ));
        }

        let now = Utc::now().naive_utc();
        if stored.expires_at < now {
            return Err(AppError::Unauthorized(
                "Refresh token sudah kedaluwarsa".to_string(),
            ));
        }

        // Rotasi token: cabut token lama dan terbitkan token baru
        self.users.revoke_refresh_token(&token_hash).await?;

        let user = self
            .users
            .find_by_id(stored.user_id)
            .await?
            .ok_or_else(|| AppError::Unauthorized("Pemilik token tidak ditemukan".to_string()))?;

        if user.status != "active" {
            return Err(AppError::Forbidden("Akun tidak aktif".to_string()));
        }

        self.issue_tokens(user).await
    }

    pub async fn logout(&self, user_id: u64, raw_refresh: Option<&str>) -> Result<(), AppError> {
        if let Some(rt) = raw_refresh {
            let token_hash = sha256_hex(rt.trim());
            self.users.revoke_refresh_token(&token_hash).await?;
        } else {
            self.users.revoke_all_user_tokens(user_id).await?;
        }
        Ok(())
    }

    pub async fn me(&self, user_id: u64) -> Result<UserSummary, AppError> {
        let user = self
            .users
            .find_by_id(user_id)
            .await?
            .ok_or_else(|| AppError::NotFound("User tidak ditemukan".to_string()))?;

        Ok(UserSummary {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
        })
    }

    pub fn verify_access_token(&self, token: &str) -> Result<AccessClaims, AppError> {
        let data = decode::<AccessClaims>(
            token,
            &DecodingKey::from_secret(self.config.jwt_secret.as_bytes()),
            &Validation::default(),
        )
        .map_err(|_| AppError::Unauthorized("Token tidak valid atau kedaluwarsa".to_string()))?;
        Ok(data.claims)
    }

    async fn issue_tokens(&self, user: UserRow) -> Result<AuthTokensResponse, AppError> {
        let now = Utc::now();
        let exp = (now + ChronoDuration::seconds(self.config.jwt_access_ttl_secs)).timestamp();
        let claims = AccessClaims {
            sub: user.id,
            email: user.email.clone(),
            role: user.role.clone(),
            exp: exp.max(0) as usize,
            iat: now.timestamp().max(0) as usize,
        };

        let access_token = encode(
            &Header::default(),
            &claims,
            &EncodingKey::from_secret(self.config.jwt_secret.as_bytes()),
        )
        .map_err(|e| AppError::Internal(anyhow::anyhow!("Gagal menandatangani JWT: {e}")))?;

        let raw_refresh = format!("{}-{}", Uuid::new_v4(), Uuid::new_v4());
        let refresh_hash = sha256_hex(&raw_refresh);
        let refresh_exp =
            (now + ChronoDuration::seconds(self.config.jwt_refresh_ttl_secs)).naive_utc();

        self.users
            .store_refresh_token(user.id, &refresh_hash, refresh_exp)
            .await?;

        Ok(AuthTokensResponse {
            token_type: "Bearer".to_string(),
            access_token,
            refresh_token: raw_refresh,
            expires_in_seconds: self.config.jwt_access_ttl_secs,
            user: UserSummary {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                status: user.status,
            },
        })
    }
}

/// Password hashing CPU-bound dijalankan di blocking thread pool agar tidak memblokir worker Tokio.
pub async fn hash_password(password: String) -> Result<String, AppError> {
    tokio::task::spawn_blocking(move || {
        let salt = SaltString::generate(&mut OsRng);
        Argon2::default()
            .hash_password(password.as_bytes(), &salt)
            .map(|h| h.to_string())
            .map_err(|e| AppError::Internal(anyhow::anyhow!("Gagal hash password: {e}")))
    })
    .await
    .map_err(|e| AppError::Internal(anyhow::anyhow!("Blocking task gagal: {e}")))?
}

pub async fn verify_password(password: String, hash: String) -> Result<bool, AppError> {
    tokio::task::spawn_blocking(move || {
        let parsed = PasswordHash::new(&hash)
            .map_err(|e| AppError::Internal(anyhow::anyhow!("Format hash invalid: {e}")))?;
        Ok(Argon2::default()
            .verify_password(password.as_bytes(), &parsed)
            .is_ok())
    })
    .await
    .map_err(|e| AppError::Internal(anyhow::anyhow!("Blocking task gagal: {e}")))?
}

pub fn sha256_hex(input: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}
