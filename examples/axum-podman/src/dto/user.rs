use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

use crate::dto::common::{add_error, is_valid_email, ValidateInput};
use crate::errors::ValidationMap;

#[derive(Debug, Deserialize, IntoParams)]
pub struct UserListQuery {
    pub page: Option<u64>,
    pub per_page: Option<u64>,
    pub search: Option<String>,
    pub status: Option<String>,
    pub role: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct CreateUserRequest {
    pub name: String,
    pub email: String,
    pub password: String,
    pub role: Option<String>,
    pub status: Option<String>,
}

impl ValidateInput for CreateUserRequest {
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
        if let Some(ref role) = self.role {
            if !matches!(role.as_str(), "admin" | "manager" | "staff") {
                add_error(&mut errors, "role", "Role harus admin, manager, atau staff");
            }
        }
        if let Some(ref status) = self.status {
            if !matches!(status.as_str(), "active" | "inactive" | "suspended") {
                add_error(
                    &mut errors,
                    "status",
                    "Status harus active, inactive, atau suspended",
                );
            }
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateUserRequest {
    pub name: Option<String>,
    pub role: Option<String>,
    pub status: Option<String>,
}

impl ValidateInput for UpdateUserRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if let Some(ref name) = self.name {
            if name.trim().len() < 2 {
                add_error(&mut errors, "name", "Nama minimal 2 karakter");
            }
        }
        if let Some(ref role) = self.role {
            if !matches!(role.as_str(), "admin" | "manager" | "staff") {
                add_error(&mut errors, "role", "Role harus admin, manager, atau staff");
            }
        }
        if let Some(ref status) = self.status {
            if !matches!(status.as_str(), "active" | "inactive" | "suspended") {
                add_error(
                    &mut errors,
                    "status",
                    "Status harus active, inactive, atau suspended",
                );
            }
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Serialize, ToSchema)]
pub struct UserResponse {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub role: String,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}
