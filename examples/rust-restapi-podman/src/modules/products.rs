//! Modul produk: CRUD + pagination + filter + JOIN ke kategori.

use crate::error::{AppError, AppResult};
use crate::middleware::auth::{AdminUser, AuthUser};
use crate::pagination::{sanitize_order, sanitize_sort, Pagination};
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
pub struct ProductView {
    pub id: u64,
    pub category_id: u64,
    pub category_name: String,
    pub name: String,
    pub price: Decimal,
    pub stock: i64,
    pub created_at: String,
}

#[derive(Debug, sqlx::FromRow)]
struct ProductRow {
    id: u64,
    category_id: u64,
    category_name: String,
    name: String,
    price: Decimal,
    stock: i64,
    created_at: chrono::NaiveDateTime,
}

#[derive(Debug, Deserialize, utoipa::ToSchema)]
pub struct ProductRequest {
    pub category_id: u64,
    pub name: String,
    pub price: Decimal,
    pub stock: Option<i64>,
}

#[derive(Debug, Deserialize)]
pub struct ProductListQuery {
    #[serde(flatten)]
    pub pagination: Pagination,
    pub q: Option<String>,
    pub category_id: Option<u64>,
    pub min_price: Option<Decimal>,
    pub max_price: Option<Decimal>,
    pub sort: Option<String>,
    pub order: Option<String>,
}

fn validate(req: &ProductRequest) -> AppResult<()> {
    let mut errors: HashMap<String, Vec<String>> = HashMap::new();

    if req.name.trim().is_empty() || req.name.trim().len() > 150 {
        errors.entry("name".into()).or_default().push("Nama produk 1–150 karakter".into());
    }
    if req.price <= Decimal::ZERO {
        errors.entry("price".into()).or_default().push("Harga harus lebih dari 0".into());
    }
    if let Some(stock) = req.stock {
        if stock < 0 {
            errors.entry("stock".into()).or_default().push("Stok tidak boleh negatif".into());
        }
    }
    if req.category_id == 0 {
        errors.entry("category_id".into()).or_default().push("Kategori wajib dipilih".into());
    }

    if errors.is_empty() {
        Ok(())
    } else {
        Err(AppError::Validation(errors))
    }
}

const COLUMNS: &[&str] = &["id", "name", "price", "stock", "created_at"];

#[utoipa::path(
    get,
    path = "/api/products",
    tag = "Products",
    summary = "Daftar produk dengan filter, pagination, dan urutan",
    params(
        ("page" = Option<u64>, Query, description = "Nomor halaman"),
        ("per_page" = Option<u64>, Query, description = "Jumlah baris per halaman"),
        ("q" = Option<String>, Query, description = "Cari nama produk"),
        ("category_id" = Option<u64>, Query, description = "Saring per kategori"),
        ("min_price" = Option<rust_decimal::Decimal>, Query, description = "Harga minimum"),
        ("max_price" = Option<rust_decimal::Decimal>, Query, description = "Harga maksimum"),
        ("sort" = Option<String>, Query, description = "id | name | price | stock | created_at"),
        ("order" = Option<String>, Query, description = "asc | desc")
    ),
    security(("bearerAuth" = [])),
    responses(
        (status = 200, description = "Daftar produk", body = Object),
        (status = 401, description = "Belum login", body = Object)
    )
)]
pub async fn list(
    State(state): State<AppState>,
    _user: AuthUser,
    Query(query): Query<ProductListQuery>,
) -> AppResult<impl IntoResponse> {
    let p = query.pagination;
    let sort = sanitize_sort(query.sort.as_deref(), COLUMNS, "id");
    let order = sanitize_order(query.order.as_deref());
    let search = query.q.clone().unwrap_or_default();

    // Klausa WHERE dibangun bertahap; nilai selalu di-bind sebagai parameter.
    let mut where_parts = vec!["p.name LIKE ?".to_string()];
    let mut binds: Vec<String> = Vec::new();
    binds.push(format!("%{search}%"));

    if let Some(cat) = query.category_id {
        where_parts.push("p.category_id = ?".into());
        binds.push(cat.to_string());
    }
    if let Some(min) = query.min_price {
        where_parts.push("p.price >= ?".into());
        binds.push(min.to_string());
    }
    if let Some(max) = query.max_price {
        where_parts.push("p.price <= ?".into());
        binds.push(max.to_string());
    }

    let sql = format!(
        "SELECT p.id, p.category_id, c.name AS category_name, p.name, p.price, p.stock, p.created_at
         FROM products p
         JOIN categories c ON c.id = p.category_id
         WHERE {}
         ORDER BY p.{sort} {order} LIMIT ? OFFSET ?",
        where_parts.join(" AND ")
    );

    let mut query_builder = sqlx::query_as::<_, ProductRow>(&sql);
    for b in &binds {
        query_builder = query_builder.bind(b.clone());
    }
    query_builder = query_builder.bind(p.per_page()).bind(p.offset());
    let rows = query_builder.fetch_all(&state.pool).await?;

    let count_sql = format!(
        "SELECT COUNT(*) FROM products p WHERE {}",
        where_parts.join(" AND ")
    );
    // COUNT(*) di MariaDB = BIGINT (signed) → decode i64, baru di-cast.
    let mut count_builder = sqlx::query_scalar::<_, i64>(&count_sql);
    for b in &binds {
        count_builder = count_builder.bind(b.clone());
    }
    let total = count_builder.fetch_one(&state.pool).await? as u64;

    let data: Vec<ProductView> = rows.into_iter().map(Into::into).collect();
    Ok(response::list("Daftar produk", data, p.page(), p.per_page(), total))
}

#[utoipa::path(
    get,
    path = "/api/products/{id}",
    tag = "Products",
    summary = "Detail satu produk",
    params(("id" = u64, Path, description = "ID produk")),
    security(("bearerAuth" = [])),
    responses(
        (status = 200, description = "Produk ditemukan", body = ProductView),
        (status = 404, description = "Produk tidak ditemukan", body = Object)
    )
)]
pub async fn detail(
    State(state): State<AppState>,
    _user: AuthUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    let row = find(&state, id).await?;
    Ok(response::ok("Produk ditemukan", ProductView::from(row)))
}

#[utoipa::path(
    post,
    path = "/api/products",
    tag = "Products",
    summary = "Buat produk baru (admin)",
    request_body = ProductRequest,
    security(("bearerAuth" = [])),
    responses(
        (status = 201, description = "Produk dibuat", body = ProductView),
        (status = 422, description = "Validasi gagal", body = Object)
    )
)]
pub async fn create(
    State(state): State<AppState>,
    _admin: AdminUser,
    Json(req): Json<ProductRequest>,
) -> AppResult<impl IntoResponse> {
    validate(&req)?;

    let category_exists: i64 =
        sqlx::query_scalar("SELECT COUNT(*) FROM categories WHERE id = ?")
            .bind(req.category_id)
            .fetch_one(&state.pool)
            .await?;
    if category_exists == 0 {
        return Err(AppError::Validation(HashMap::from([(
            "category_id".to_string(),
            vec!["Kategori tidak ditemukan".to_string()],
        )])));
    }

    // Stok awal dicatat sebagai movement supaya riwayatnya lengkap.
    let mut tx = state.pool.begin().await?;
    let id = sqlx::query(
        "INSERT INTO products (category_id, name, price, stock) VALUES (?, ?, ?, ?)",
    )
    .bind(req.category_id)
    .bind(req.name.trim())
    .bind(req.price)
    .bind(req.stock.unwrap_or(0))
    .execute(&mut *tx)
    .await?
    .last_insert_id();

    let initial = req.stock.unwrap_or(0);
    if initial != 0 {
        sqlx::query(
            "INSERT INTO stock_movements (product_id, delta, reason, ref_type, ref_id)
             VALUES (?, ?, 'Stok awal', NULL, NULL)",
        )
        .bind(id)
        .bind(initial)
        .execute(&mut *tx)
        .await?;
    }
    tx.commit().await?;

    let row = find(&state, id).await?;
    tracing::info!(product_id = id, "produk dibuat");
    Ok((
        StatusCode::CREATED,
        [(header::LOCATION, format!("/api/products/{id}"))],
        response::created("Produk dibuat", ProductView::from(row)),
    ))
}

pub async fn update(
    State(state): State<AppState>,
    _admin: AdminUser,
    Path(id): Path<u64>,
    Json(req): Json<ProductRequest>,
) -> AppResult<impl IntoResponse> {
    validate(&req)?;

    let affected = sqlx::query(
        "UPDATE products SET category_id = ?, name = ?, price = ? WHERE id = ?",
    )
    .bind(req.category_id)
    .bind(req.name.trim())
    .bind(req.price)
    .bind(id)
    .execute(&state.pool)
    .await?
    .rows_affected();

    if affected == 0 {
        return Err(AppError::NotFound("Produk".into()));
    }

    // Stok TIDAK diubah lewat endpoint ini — hanya lewat adjustment
    // di modul inventory agar selalu ada jejaknya.
    let row = find(&state, id).await?;
    Ok(response::ok("Produk diperbarui", ProductView::from(row)))
}

pub async fn delete(
    State(state): State<AppState>,
    _admin: AdminUser,
    Path(id): Path<u64>,
) -> AppResult<impl IntoResponse> {
    let used: i64 = sqlx::query_scalar(
        "SELECT COUNT(*) FROM order_items WHERE product_id = ?",
    )
    .bind(id)
    .fetch_one(&state.pool)
    .await?;
    if used > 0 {
        return Err(AppError::Conflict(
            "Produk sudah pernah dipesan — gunakan penyesuaian stok alih-alih menghapus".into(),
        ));
    }

    let mut tx = state.pool.begin().await?;
    sqlx::query("DELETE FROM stock_movements WHERE product_id = ?")
        .bind(id)
        .execute(&mut *tx)
        .await?;
    let affected = sqlx::query("DELETE FROM products WHERE id = ?")
        .bind(id)
        .execute(&mut *tx)
        .await?
        .rows_affected();
    tx.commit().await?;

    if affected == 0 {
        return Err(AppError::NotFound("Produk".into()));
    }

    tracing::warn!(product_id = id, "produk dihapus");
    Ok(StatusCode::NO_CONTENT)
}

async fn find(state: &AppState, id: u64) -> AppResult<ProductRow> {
    sqlx::query_as::<_, ProductRow>(
        "SELECT p.id, p.category_id, c.name AS category_name, p.name, p.price, p.stock, p.created_at
         FROM products p JOIN categories c ON c.id = p.category_id
         WHERE p.id = ?",
    )
    .bind(id)
    .fetch_optional(&state.pool)
    .await?
    .ok_or_else(|| AppError::NotFound("Produk".into()))
}

impl From<ProductRow> for ProductView {
    fn from(r: ProductRow) -> Self {
        ProductView {
            id: r.id,
            category_id: r.category_id,
            category_name: r.category_name,
            name: r.name,
            price: r.price,
            stock: r.stock,
            created_at: r.created_at.format("%Y-%m-%dT%H:%M:%S").to_string(),
        }
    }
}
