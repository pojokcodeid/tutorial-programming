//! Modul inventory: penyesuaian stok & riwayat pergerakan.
//!
//! Stok tidak pernah diubah langsung — selalu lewat `stock_movements`
//! sehingga setiap perubahan punya jejak (siapa, kapan, kenapa).

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthUser;
use crate::pagination::{sanitize_order, Pagination};
use crate::response;
use crate::state::AppState;
use axum::extract::{Query, State};
use axum::http::StatusCode;
use axum::response::IntoResponse;
use axum::Json;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct MovementView {
    pub id: u64,
    pub product_id: u64,
    pub product_name: String,
    pub delta: i64,
    pub reason: String,
    pub created_at: String,
}

#[derive(Debug, sqlx::FromRow)]
struct MovementRow {
    id: u64,
    product_id: u64,
    product_name: String,
    delta: i64,
    reason: String,
    created_at: chrono::NaiveDateTime,
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct AdjustmentRequest {
    pub product_id: u64,
    /// Positif = stok masuk, negatif = stok keluar.
    pub delta: i64,
    pub reason: String,
}

#[derive(Debug, Deserialize)]
pub struct MovementListQuery {
    #[serde(flatten)]
    pub pagination: Pagination,
    pub product_id: Option<u64>,
    pub order: Option<String>,
}

pub async fn adjust(
    State(state): State<AppState>,
    user: AuthUser,
    Json(req): Json<AdjustmentRequest>,
) -> AppResult<impl IntoResponse> {
    let mut errors: HashMap<String, Vec<String>> = HashMap::new();
    if req.delta == 0 {
        errors
            .entry("delta".into())
            .or_default()
            .push("Delta tidak boleh 0".into());
    }
    if req.reason.trim().is_empty() {
        errors
            .entry("reason".into())
            .or_default()
            .push("Alasan wajib diisi".into());
    }
    if !errors.is_empty() {
        return Err(AppError::Validation(errors));
    }

    let mut tx = state.pool.begin().await?;

    // SELECT ... FOR UPDATE mengunci baris produk selama transaksi berjalan,
    // sehingga dua adjustment bersamaan tidak saling menimpa.
    let stock: Option<i64> = sqlx::query_scalar(
        "SELECT stock FROM products WHERE id = ? FOR UPDATE",
    )
    .bind(req.product_id)
    .fetch_optional(&mut *tx)
    .await?;

    let current = stock.ok_or_else(|| AppError::NotFound("Produk".into()))?;
    let next = current + req.delta;
    if next < 0 {
        return Err(AppError::Conflict(format!(
            "Stok tidak cukup: tersisa {current}, diminta {}",
            req.delta.abs()
        )));
    }

    sqlx::query("UPDATE products SET stock = ? WHERE id = ?")
        .bind(next)
        .bind(req.product_id)
        .execute(&mut *tx)
        .await?;

    let movement_id = sqlx::query(
        "INSERT INTO stock_movements (product_id, delta, reason, ref_type, ref_id)
         VALUES (?, ?, ?, 'adjustment', NULL)",
    )
    .bind(req.product_id)
    .bind(req.delta)
    .bind(req.reason.trim())
    .execute(&mut *tx)
    .await?
    .last_insert_id();

    tx.commit().await?;

    tracing::info!(
        product_id = req.product_id,
        delta = req.delta,
        actor = user.0.id,
        "stok disesuaikan"
    );

    let row = sqlx::query_as::<_, MovementRow>(
        "SELECT m.id, m.product_id, p.name AS product_name, m.delta, m.reason, m.created_at
         FROM stock_movements m JOIN products p ON p.id = m.product_id
         WHERE m.id = ?",
    )
    .bind(movement_id)
    .fetch_one(&state.pool)
    .await?;

    Ok((
        StatusCode::CREATED,
        response::created("Penyesuaian stok tersimpan", MovementView::from(row)),
    ))
}

pub async fn movements(
    State(state): State<AppState>,
    _user: AuthUser,
    Query(query): Query<MovementListQuery>,
) -> AppResult<impl IntoResponse> {
    let p: Pagination = query.pagination;
    let order = sanitize_order(query.order.as_deref());

    let (where_sql, product_bind) = match query.product_id {
        Some(id) => ("WHERE m.product_id = ?".to_string(), Some(id)),
        None => (String::new(), None),
    };

    let sql = format!(
        "SELECT m.id, m.product_id, p.name AS product_name, m.delta, m.reason, m.created_at
         FROM stock_movements m JOIN products p ON p.id = m.product_id
         {where_sql}
         ORDER BY m.id {order} LIMIT ? OFFSET ?"
    );

    let mut builder = sqlx::query_as::<_, MovementRow>(&sql);
    if let Some(id) = product_bind {
        builder = builder.bind(id);
    }
    let rows = builder
        .bind(p.per_page())
        .bind(p.offset())
        .fetch_all(&state.pool)
        .await?;

    let count_sql = format!("SELECT COUNT(*) FROM stock_movements m {where_sql}");
    // COUNT(*) di MariaDB = BIGINT (signed) → decode i64, baru di-cast.
    let mut count_builder = sqlx::query_scalar::<_, i64>(&count_sql);
    if let Some(id) = product_bind {
        count_builder = count_builder.bind(id);
    }
    let total = count_builder.fetch_one(&state.pool).await? as u64;

    let data: Vec<MovementView> = rows.into_iter().map(Into::into).collect();
    Ok(response::list("Riwayat pergerakan stok", data, p.page(), p.per_page(), total))
}

impl From<MovementRow> for MovementView {
    fn from(r: MovementRow) -> Self {
        MovementView {
            id: r.id,
            product_id: r.product_id,
            product_name: r.product_name,
            delta: r.delta,
            reason: r.reason,
            created_at: r.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
        }
    }
}

/// Helper bersama: kurangi stok + catat movement di dalam transaksi.
/// Dipakai juga oleh modul orders.
pub async fn decrease_stock(
    tx: &mut sqlx::Transaction<'_, sqlx::MySql>,
    product_id: u64,
    qty: i64,
    reason: &str,
    ref_type: &str,
    ref_id: u64,
) -> Result<(), AppError> {
    let result = sqlx::query(
        "UPDATE products SET stock = stock - ?
         WHERE id = ? AND stock >= ?",
    )
    .bind(qty)
    .bind(product_id)
    .bind(qty)
    .execute(&mut **tx)
    .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::Conflict(format!(
            "Stok produk {product_id} tidak cukup"
        )));
    }

    sqlx::query(
        "INSERT INTO stock_movements (product_id, delta, reason, ref_type, ref_id)
         VALUES (?, ?, ?, ?, ?)",
    )
    .bind(product_id)
    .bind(-qty)
    .bind(reason)
    .bind(ref_type)
    .bind(ref_id)
    .execute(&mut **tx)
    .await?;

    Ok(())
}
