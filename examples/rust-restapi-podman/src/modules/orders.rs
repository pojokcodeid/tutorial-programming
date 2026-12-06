//! Modul order: pembuatan order dalam SATU transaksi.
//!
//! Total dihitung oleh server dari harga di database — klien tidak pernah
//! boleh mempercayai `total` yang dikirimnya sendiri.

use crate::error::{AppError, AppResult};
use crate::middleware::auth::AuthUser;
use crate::modules::inventory::decrease_stock;
use crate::pagination::{sanitize_order, Pagination};
use crate::response;
use crate::state::AppState;
use axum::extract::{Path, Query, State};
use axum::http::{header, StatusCode};
use axum::response::IntoResponse;
use axum::Json;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct OrderItemView {
    pub product_id: u64,
    pub product_name: String,
    pub quantity: i64,
    pub unit_price: Decimal,
    pub subtotal: Decimal,
}

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct OrderView {
    pub id: u64,
    pub user_id: u64,
    pub status: String,
    pub total: Decimal,
    pub items: Vec<OrderItemView>,
    pub created_at: String,
}

#[derive(Debug, sqlx::FromRow)]
struct OrderRow {
    id: u64,
    user_id: u64,
    status: String,
    total: Decimal,
    created_at: chrono::NaiveDateTime,
}

#[derive(Debug, sqlx::FromRow)]
struct ItemRow {
    product_id: u64,
    product_name: String,
    quantity: i64,
    unit_price: Decimal,
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct CreateOrderItem {
    pub product_id: u64,
    pub quantity: i64,
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct CreateOrderRequest {
    pub items: Vec<CreateOrderItem>,
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct UpdateStatusRequest {
    pub status: String,
}

#[derive(Debug, Deserialize)]
pub struct OrderListQuery {
    #[serde(flatten)]
    pub pagination: Pagination,
    pub status: Option<String>,
    pub order: Option<String>,
}

const VALID_STATUS: &[&str] = &["pending", "paid", "shipped", "cancelled"];

#[utoipa::path(
    post,
    path = "/api/orders",
    tag = "Orders",
    summary = "Buat order (satu transaksi)",
    description = "Harga diambil dari database. Bila stok kurang pada satu item, seluruh order dibatalkan.",
    request_body = CreateOrderRequest,
    security(("bearerAuth" = [])),
    responses(
        (status = 201, description = "Order dibuat", body = OrderView),
        (status = 409, description = "Stok tidak cukup", body = Object),
        (status = 422, description = "Validasi gagal", body = Object)
    )
)]
pub async fn create(
    State(state): State<AppState>,
    user: AuthUser,
    Json(req): Json<CreateOrderRequest>,
) -> AppResult<impl IntoResponse> {
    if req.items.is_empty() {
        return Err(AppError::Validation(HashMap::from([(
            "items".to_string(),
            vec!["Order minimal berisi 1 produk".to_string()],
        )])));
    }
    for item in &req.items {
        if item.quantity <= 0 {
            return Err(AppError::Validation(HashMap::from([(
                "items".to_string(),
                vec![format!("Jumlah produk {} harus lebih dari 0", item.product_id)],
            )])));
        }
    }

    let user_id = user.0.id;
    let mut tx = state.pool.begin().await?;

    // Harga diambil dari database, bukan dari request klien.
    let mut total = Decimal::ZERO;
    let mut priced: Vec<(u64, i64, Decimal)> = Vec::new();

    for item in &req.items {
        let row: Option<(Decimal,)> = sqlx::query_as(
            "SELECT price FROM products WHERE id = ? FOR UPDATE",
        )
        .bind(item.product_id)
        .fetch_optional(&mut *tx)
        .await?;

        let price = row
            .map(|r| r.0)
            .ok_or_else(|| AppError::NotFound(format!("Produk {}", item.product_id)))?;

        total += price * Decimal::from(item.quantity);
        priced.push((item.product_id, item.quantity, price));
    }

    let order_id = sqlx::query(
        "INSERT INTO orders (user_id, status, total) VALUES (?, 'pending', ?)",
    )
    .bind(user_id)
    .bind(total)
    .execute(&mut *tx)
    .await?
    .last_insert_id();

    for (product_id, quantity, unit_price) in &priced {
        sqlx::query(
            "INSERT INTO order_items (order_id, product_id, quantity, unit_price)
             VALUES (?, ?, ?, ?)",
        )
        .bind(order_id)
        .bind(product_id)
        .bind(quantity)
        .bind(unit_price)
        .execute(&mut *tx)
        .await?;

        // Satu transaksi: kalau stok kurang, SELURUH order batal (rollback).
        decrease_stock(
            &mut tx,
            *product_id,
            *quantity,
            "Pesanan",
            "order",
            order_id,
        )
        .await?;
    }

    tx.commit().await?;

    tracing::info!(order_id, user_id, total = %total, "order dibuat");
    let view = load_order(&state, order_id, user_id).await?;
    Ok((
        StatusCode::CREATED,
        [(header::LOCATION, format!("/api/orders/{order_id}"))],
        response::created("Order dibuat", view),
    ))
}

#[utoipa::path(
    get,
    path = "/api/orders",
    tag = "Orders",
    summary = "Daftar order",
    description = "User biasa hanya melihat ordernya sendiri; admin melihat semua.",
    params(
        ("page" = Option<u64>, Query, description = "Nomor halaman"),
        ("per_page" = Option<u64>, Query, description = "Jumlah baris per halaman"),
        ("status" = Option<String>, Query, description = "pending | paid | shipped | cancelled")
    ),
    security(("bearerAuth" = [])),
    responses(
        (status = 200, description = "Daftar order", body = Object),
        (status = 401, description = "Belum login", body = Object)
    )
)]
pub async fn list(
    State(state): State<AppState>,
    user: AuthUser,
    Query(query): Query<OrderListQuery>,
) -> AppResult<impl IntoResponse> {
    let p: Pagination = query.pagination;
    let order = sanitize_order(query.order.as_deref());

    // User biasa hanya melihat ordernya sendiri; admin melihat semua.
    let (scope_sql, scope_bind) = if user.0.is_admin() {
        (String::new(), None)
    } else {
        ("WHERE o.user_id = ?".to_string(), Some(user.0.id))
    };
    let status_sql = match &query.status {
        Some(s) if VALID_STATUS.contains(&s.as_str()) => {
            if scope_sql.is_empty() {
                format!("WHERE o.status = '{s}'")
            } else {
                format!("AND o.status = '{s}'")
            }
        }
        Some(_) => {
            return Err(AppError::BadRequest(
                "Status harus pending, paid, shipped, atau cancelled".into(),
            ))
        }
        None => String::new(),
    };

    let sql = format!(
        "SELECT o.id, o.user_id, o.status, o.total, o.created_at
         FROM orders o {scope_sql} {status_sql}
         ORDER BY o.id {order} LIMIT ? OFFSET ?"
    );
    let mut builder = sqlx::query_as::<_, OrderRow>(&sql);
    if let Some(id) = scope_bind {
        builder = builder.bind(id);
    }
    let rows = builder
        .bind(p.per_page())
        .bind(p.offset())
        .fetch_all(&state.pool)
        .await?;

    let count_sql = format!("SELECT COUNT(*) FROM orders o {scope_sql} {status_sql}");
    // COUNT(*) di MariaDB = BIGINT (signed) → decode i64, baru di-cast.
    let mut count_builder = sqlx::query_scalar::<_, i64>(&count_sql);
    if let Some(id) = scope_bind {
        count_builder = count_builder.bind(id);
    }
    let total = count_builder.fetch_one(&state.pool).await? as u64;

    let mut data = Vec::with_capacity(rows.len());
    for row in rows {
        data.push(load_order(&state, row.id, user.0.id).await?);
    }

    Ok(response::list("Daftar order", data, p.page(), p.per_page(), total))
}

pub async fn detail(
    State(state): State<AppState>,
    user: AuthUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    let view = load_order(&state, id, user.0.id).await?;
    Ok(response::ok("Order ditemukan", view))
}

pub async fn update_status(
    State(state): State<AppState>,
    user: AuthUser,
    Path(id): Path<u64>,
    Json(req): Json<UpdateStatusRequest>,
) -> AppResult<impl IntoResponse> {
    if !VALID_STATUS.contains(&req.status.as_str()) {
        return Err(AppError::Validation(HashMap::from([(
            "status".to_string(),
            vec!["Status harus pending, paid, shipped, atau cancelled".to_string()],
        )])));
    }

    // Muat dulu untuk memeriksa kepemilikan sebelum menulis apa pun.
    let current = load_order(&state, id, user.0.id).await?;
    if current.status == "cancelled" {
        return Err(AppError::Conflict(
            "Order yang sudah dibatalkan tidak bisa diubah statusnya".into(),
        ));
    }

    // Membatalkan order mengembalikan stok — dalam transaksi yang sama.
    let mut tx = state.pool.begin().await?;
    if req.status == "cancelled" && current.status != "cancelled" {
        for item in &current.items {
            let result = sqlx::query(
                "UPDATE products SET stock = stock + ? WHERE id = ?",
            )
            .bind(item.quantity)
            .bind(item.product_id)
            .execute(&mut *tx)
            .await?;
            if result.rows_affected() == 0 {
                return Err(AppError::NotFound("Produk pada order ini".into()));
            }
            sqlx::query(
                "INSERT INTO stock_movements (product_id, delta, reason, ref_type, ref_id)
                 VALUES (?, ?, 'Order dibatalkan', 'order', ?)",
            )
            .bind(item.product_id)
            .bind(item.quantity)
            .bind(id)
            .execute(&mut *tx)
            .await?;
        }
    }

    let affected = sqlx::query("UPDATE orders SET status = ? WHERE id = ?")
        .bind(&req.status)
        .bind(id)
        .execute(&mut *tx)
        .await?
        .rows_affected();
    if affected == 0 {
        return Err(AppError::NotFound("Order".into()));
    }
    tx.commit().await?;

    tracing::info!(order_id = id, status = %req.status, actor = user.0.id, "status order diubah");
    let view = load_order(&state, id, user.0.id).await?;
    Ok(response::ok("Status order diperbarui", view))
}

/// Muat order lengkap beserta itemnya.
async fn load_order(state: &AppState, id: u64, requester: u64) -> AppResult<OrderView> {
    let row = sqlx::query_as::<_, OrderRow>(
        "SELECT id, user_id, status, total, created_at FROM orders WHERE id = ?",
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::NotFound("Order".into()))?;

    if row.user_id != requester && !state_is_admin(state, requester).await {
        // Pesan sengaja sama dengan "tidak ditemukan" agar ID orang lain
        // tidak bisa ditebak.
        return Err(AppError::NotFound("Order".into()));
    }

    let items = sqlx::query_as::<_, ItemRow>(
        "SELECT oi.product_id, p.name AS product_name, oi.quantity, oi.unit_price
         FROM order_items oi JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ? ORDER BY oi.id",
    )
    .bind(id)
    .fetch_all(&state.pool)
    .await?;

    Ok(OrderView {
        id: row.id,
        user_id: row.user_id,
        status: row.status,
        total: row.total,
        items: items
            .into_iter()
            .map(|i| OrderItemView {
                product_id: i.product_id,
                product_name: i.product_name,
                quantity: i.quantity,
                unit_price: i.unit_price,
                subtotal: i.unit_price * Decimal::from(i.quantity),
            })
            .collect(),
        created_at: row.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
    })
}

async fn state_is_admin(state: &AppState, user_id: u64) -> bool {
    let role: Option<String> = sqlx::query_scalar::<_, String>(
        "SELECT role FROM users WHERE id = ?",
    )
    .bind(user_id)
    .fetch_optional(&state.pool)
    .await
    .ok()
    .flatten();
    role.as_deref() == Some("admin")
}
