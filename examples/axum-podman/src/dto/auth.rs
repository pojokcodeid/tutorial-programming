use serde::{Deserialize, Serialize};
use utoipa::ToSchema;

use crate::dto::common::{add_error, is_valid_email, ValidateInput};
use crate::errors::ValidationMap;

#[derive(Debug, Deserialize, ToSchema)]
pub struct RegisterRequest {
    pub name: String,
    pub email: String,
    pub password: String,
}

impl ValidateInput for RegisterRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if self.name.trim().len() < 2 {
            add_error(&mut errors, "name", "Nama minimal 2 karakter");
        }
        if !is_valid_email(&self.email) {
            add_error(&mut errors, "email", "Email format is invalid");
        }
        if self.password.len() < 8 {
            add_error(&mut errors, "password", "Password minimal 8 karakter");
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

impl ValidateInput for LoginRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if !is_valid_email(&self.email) {
            add_error(&mut errors, "email", "Email format is invalid");
        }
        if self.password.is_empty() {
            add_error(&mut errors, "password", "Password wajib diisi");
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct RefreshTokenRequest {
    pub refresh_token: String,
}

impl ValidateInput for RefreshTokenRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if self.refresh_token.trim().is_empty() {
            add_error(&mut errors, "refresh_token", "Refresh token wajib diisi");
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Serialize, ToSchema)]
pub struct AuthTokensResponse {
    pub token_type: String,
    pub access_token: String,
    pub refresh_token: String,
    pub expires_in_seconds: i64,
    pub user: UserSummary,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct UserSummary {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub role: String,
    pub status: String,
}
