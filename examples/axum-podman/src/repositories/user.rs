use chrono::NaiveDateTime;
use sqlx::{MySqlPool, QueryBuilder};

use crate::dto::user::UserListQuery;
use crate::errors::AppError;
use crate::models::user::{RefreshTokenRow, UserRow};

#[derive(Clone)]
pub struct UserRepository {
    pool: MySqlPool,
}

impl UserRepository {
    pub fn new(pool: MySqlPool) -> Self {
        Self { pool }
    }

    pub async fn find_by_id(&self, id: u64) -> Result<Option<UserRow>, AppError> {
        let row = sqlx::query_as::<_, UserRow>(
            "SELECT id, name, email, password_hash, role, status, created_at, updated_at
             FROM users WHERE id = ?",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row)
    }

    pub async fn find_by_email(&self, email: &str) -> Result<Option<UserRow>, AppError> {
        let row = sqlx::query_as::<_, UserRow>(
            "SELECT id, name, email, password_hash, role, status, created_at, updated_at
             FROM users WHERE email = ?",
        )
        .bind(email)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row)
    }

    pub async fn create(
        &self,
        name: &str,
        email: &str,
        password_hash: &str,
        role: &str,
        status: &str,
    ) -> Result<UserRow, AppError> {
        let res = sqlx::query(
            "INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)",
        )
        .bind(name)
        .bind(email)
        .bind(password_hash)
        .bind(role)
        .bind(status)
        .execute(&self.pool)
        .await?;

        self.find_by_id(res.last_insert_id())
            .await?
            .ok_or_else(|| AppError::NotFound("User baru gagal dimuat".to_string()))
    }

    pub async fn list(&self, q: &UserListQuery) -> Result<(Vec<UserRow>, u64), AppError> {
        let page = q.page.unwrap_or(1).max(1);
        let per_page = q.per_page.unwrap_or(10).clamp(1, 100);
        let offset = (page - 1) * per_page;

        let mut count_qb = QueryBuilder::new("SELECT COUNT(*) FROM users WHERE 1=1");
        let mut data_qb = QueryBuilder::new(
            "SELECT id, name, email, password_hash, role, status, created_at, updated_at FROM users WHERE 1=1",
        );

        if let Some(ref search) = q.search {
            let s = search.trim();
            if !s.is_empty() {
                let like = format!("%{s}%");
                count_qb
                    .push(" AND (name LIKE ")
                    .push_bind(like.clone())
                    .push(" OR email LIKE ")
                    .push_bind(like.clone())
                    .push(")");
                data_qb
                    .push(" AND (name LIKE ")
                    .push_bind(like.clone())
                    .push(" OR email LIKE ")
                    .push_bind(like)
                    .push(")");
            }
        }
        if let Some(ref status) = q.status {
            let s = status.trim();
            if !s.is_empty() {
                count_qb.push(" AND status = ").push_bind(s.to_string());
                data_qb.push(" AND status = ").push_bind(s.to_string());
            }
        }
        if let Some(ref role) = q.role {
            let r = role.trim();
            if !r.is_empty() {
                count_qb.push(" AND role = ").push_bind(r.to_string());
                data_qb.push(" AND role = ").push_bind(r.to_string());
            }
        }

        let total: (i64,) = count_qb.build_query_as().fetch_one(&self.pool).await?;

        data_qb
            .push(" ORDER BY id DESC LIMIT ")
            .push_bind(per_page as i64)
            .push(" OFFSET ")
            .push_bind(offset as i64);

        let rows = data_qb
            .build_query_as::<UserRow>()
            .fetch_all(&self.pool)
            .await?;

        Ok((rows, total.0.max(0) as u64))
    }

    pub async fn update(
        &self,
        id: u64,
        name: Option<&str>,
        role: Option<&str>,
        status: Option<&str>,
    ) -> Result<UserRow, AppError> {
        let existing = self
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("User tidak ditemukan".to_string()))?;

        sqlx::query("UPDATE users SET name = ?, role = ?, status = ? WHERE id = ?")
            .bind(name.unwrap_or(&existing.name))
            .bind(role.unwrap_or(&existing.role))
            .bind(status.unwrap_or(&existing.status))
            .bind(id)
            .execute(&self.pool)
            .await?;

        self.find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("User tidak ditemukan".to_string()))
    }

    pub async fn delete(&self, id: u64) -> Result<bool, AppError> {
        let res = sqlx::query("DELETE FROM users WHERE id = ?")
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(res.rows_affected() > 0)
    }

    pub async fn store_refresh_token(
        &self,
        user_id: u64,
        token_hash: &str,
        expires_at: NaiveDateTime,
    ) -> Result<(), AppError> {
        sqlx::query("INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)")
            .bind(user_id)
            .bind(token_hash)
            .bind(expires_at)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    pub async fn find_refresh_token(
        &self,
        token_hash: &str,
    ) -> Result<Option<RefreshTokenRow>, AppError> {
        let row = sqlx::query_as::<_, RefreshTokenRow>(
            "SELECT id, user_id, token_hash, expires_at, revoked_at
             FROM refresh_tokens WHERE token_hash = ?",
        )
        .bind(token_hash)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row)
    }

    pub async fn revoke_refresh_token(&self, token_hash: &str) -> Result<(), AppError> {
        sqlx::query("UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = ? AND revoked_at IS NULL")
            .bind(token_hash)
            .execute(&self.pool)
            .await?;
        Ok(())
    }

    pub async fn revoke_all_user_tokens(&self, user_id: u64) -> Result<(), AppError> {
        sqlx::query("UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL")
            .bind(user_id)
            .execute(&self.pool)
            .await?;
        Ok(())
    }
}
