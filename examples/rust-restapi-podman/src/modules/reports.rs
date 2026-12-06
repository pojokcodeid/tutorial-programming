//! Modul laporan penjualan (agregasi SQL, bukan loop di Rust).

use crate::error::AppResult;
use crate::middleware::auth::AdminUser;
use crate::response;
use crate::state::AppState;
use axum::extract::{Query, State};
use axum::response::IntoResponse;
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};

#[derive(Debug, Default, Deserialize)]
pub struct ReportQuery {
    /// Format YYYY-MM-DD. Kosong = tanpa batas bawah.
    pub from: Option<String>,
    pub to: Option<String>,
}

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct SalesSummary {
    pub total_orders: i64,
    pub total_revenue: Decimal,
    pub average_order: Decimal,
    pub period_from: String,
    pub period_to: String,
}

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct TopProduct {
    pub product_id: u64,
    pub product_name: String,
    pub quantity_sold: i64,
    pub revenue: Decimal,
}

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct SalesReport {
    pub summary: SalesSummary,
    pub top_products: Vec<TopProduct>,
    pub by_status: Vec<StatusCount>,
}

#[derive(Debug, Serialize, utoipa::ToSchema)]
pub struct StatusCount {
    pub status: String,
    pub orders: i64,
    pub revenue: Decimal,
}

#[derive(Debug, sqlx::FromRow)]
struct SummaryRow {
    total_orders: i64,
    total_revenue: Option<Decimal>,
    average_order: Option<Decimal>,
}

#[utoipa::path(
    get,
    path = "/api/reports/sales",
    tag = "Reports",
    summary = "Laporan penjualan (admin)",
    params(
        ("from" = Option<String>, Query, description = "Tanggal mulai, format YYYY-MM-DD"),
        ("to" = Option<String>, Query, description = "Tanggal akhir, format YYYY-MM-DD")
    ),
    security(("bearerAuth" = [])),
    responses(
        (status = 200, description = "Laporan penjualan", body = SalesReport),
        (status = 403, description = "Bukan admin", body = Object)
    )
)]
pub async fn sales(
    State(state): State<AppState>,
    _admin: AdminUser,
    Query(query): Query<ReportQuery>,
) -> AppResult<impl IntoResponse> {
    let from = query.from.unwrap_or_else(|| "1970-01-01".into());
    let to = query.to.unwrap_or_else(|| "2100-01-01".into());

    // Hanya order yang tidak dibatalkan ikut dihitung sebagai pendapatan.
    let summary = sqlx::query_as::<_, SummaryRow>(
        "SELECT COUNT(*) AS total_orders,
                COALESCE(SUM(total), 0) AS total_revenue,
                COALESCE(AVG(total), 0) AS average_order
         FROM orders
         WHERE status <> 'cancelled'
           AND DATE(created_at) BETWEEN ? AND ?",
    )
    .bind(&from)
    .bind(&to)
    .fetch_one(&state.pool)
    .await?;

    // SUM() di MariaDB menghasilkan DECIMAL, jadi quantity di-cast ke SIGNED
    // agar cocok dengan `i64` di tuple baca.
    let top = sqlx::query_as::<_, (u64, String, i64, Decimal)>(
        "SELECT p.id, p.name, CAST(SUM(oi.quantity) AS SIGNED) AS qty,
                SUM(oi.quantity * oi.unit_price) AS rev
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         JOIN products p ON p.id = oi.product_id
         WHERE o.status <> 'cancelled'
           AND DATE(o.created_at) BETWEEN ? AND ?
         GROUP BY p.id, p.name
         ORDER BY rev DESC
         LIMIT 5",
    )
    .bind(&from)
    .bind(&to)
    .fetch_all(&state.pool)
    .await?;

    let by_status = sqlx::query_as::<_, (String, i64, Decimal)>(
        "SELECT status, COUNT(*), COALESCE(SUM(total), 0)
         FROM orders
         WHERE DATE(created_at) BETWEEN ? AND ?
         GROUP BY status
         ORDER BY status",
    )
    .bind(&from)
    .bind(&to)
    .fetch_all(&state.pool)
    .await?;

    let report = SalesReport {
        summary: SalesSummary {
            total_orders: summary.total_orders,
            total_revenue: summary.total_revenue.unwrap_or_else(|| Decimal::ZERO),
            average_order: summary.average_order.unwrap_or_else(|| Decimal::ZERO),
            period_from: from.clone(),
            period_to: to.clone(),
        },
        top_products: top
            .into_iter()
            .map(|(id, name, qty, rev)| TopProduct {
                product_id: id,
                product_name: name,
                quantity_sold: qty,
                revenue: rev,
            })
            .collect(),
        by_status: by_status
            .into_iter()
            .map(|(status, orders, revenue)| StatusCount {
                status,
                orders,
                revenue,
            })
            .collect(),
    };

    Ok(response::ok("Laporan penjualan", report))
}
