use crate::dto::common::{PaginatedResponse, PaginationMeta};
use crate::dto::user::{CreateUserRequest, UpdateUserRequest, UserListQuery, UserResponse};
use crate::errors::AppError;
use crate::models::user::UserRow;
use crate::repositories::user::UserRepository;
use crate::services::auth::hash_password;

#[derive(Clone)]
pub struct UserService {
    repo: UserRepository,
}

impl UserService {
    pub fn new(repo: UserRepository) -> Self {
        Self { repo }
    }

    pub async fn list(&self, q: UserListQuery) -> Result<PaginatedResponse<UserResponse>, AppError> {
        let page = q.page.unwrap_or(1).max(1);
        let per_page = q.per_page.unwrap_or(10).clamp(1, 100);
        let (rows, total) = self.repo.list(&q).await?;
        let total_pages = if total == 0 {
            1
        } else {
            total.div_ceil(per_page)
        };

        Ok(PaginatedResponse {
            success: true,
            data: rows.into_iter().map(to_dto).collect(),
            meta: PaginationMeta {
                page,
                per_page,
                total,
                total_pages,
            },
        })
    }

    pub async fn get(&self, id: u64) -> Result<UserResponse, AppError> {
        let row = self
            .repo
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("User tidak ditemukan".to_string()))?;
        Ok(to_dto(row))
    }

    pub async fn create(&self, req: CreateUserRequest) -> Result<UserResponse, AppError> {
        let email = req.email.trim().to_lowercase();
        if self.repo.find_by_email(&email).await?.is_some() {
            return Err(AppError::Conflict("Email sudah digunakan".to_string()));
        }

        let password_hash = hash_password(req.password).await?;
        let role = req.role.unwrap_or_else(|| "staff".to_string());
        let status = req.status.unwrap_or_else(|| "active".to_string());
        let row = self
            .repo
            .create(req.name.trim(), &email, &password_hash, &role, &status)
            .await?;
        Ok(to_dto(row))
    }

    pub async fn update(&self, id: u64, req: UpdateUserRequest) -> Result<UserResponse, AppError> {
        let row = self
            .repo
            .update(
                id,
                req.name.as_deref().map(str::trim),
                req.role.as_deref(),
                req.status.as_deref(),
            )
            .await?;
        Ok(to_dto(row))
    }

    pub async fn delete(&self, id: u64) -> Result<(), AppError> {
        if !self.repo.delete(id).await? {
            return Err(AppError::NotFound("User tidak ditemukan".to_string()));
        }
        Ok(())
    }
}

fn to_dto(r: UserRow) -> UserResponse {
    UserResponse {
        id: r.id,
        name: r.name,
        email: r.email,
        role: r.role,
        status: r.status,
        created_at: r.created_at,
        updated_at: r.updated_at,
    }
}
