use rust_decimal::Decimal;
use sqlx::{MySqlPool, QueryBuilder};

use crate::dto::product::ProductListQuery;
use crate::errors::AppError;
use crate::models::product::{CategoryRow, ProductWithCategoryRow};

#[derive(Clone)]
pub struct ProductRepository {
    pool: MySqlPool,
}

impl ProductRepository {
    pub fn new(pool: MySqlPool) -> Self {
        Self { pool }
    }

    pub async fn list_categories(&self) -> Result<Vec<CategoryRow>, AppError> {
        let rows = sqlx::query_as::<_, CategoryRow>(
            "SELECT id, name, slug, created_at FROM categories ORDER BY name ASC",
        )
        .fetch_all(&self.pool)
        .await?;
        Ok(rows)
    }

    pub async fn create_category(&self, name: &str, slug: &str) -> Result<CategoryRow, AppError> {
        let res = sqlx::query("INSERT INTO categories (name, slug) VALUES (?, ?)")
            .bind(name)
            .bind(slug)
            .execute(&self.pool)
            .await?;

        let row = sqlx::query_as::<_, CategoryRow>(
            "SELECT id, name, slug, created_at FROM categories WHERE id = ?",
        )
        .bind(res.last_insert_id())
        .fetch_one(&self.pool)
        .await?;
        Ok(row)
    }

    pub async fn category_exists(&self, category_id: u64) -> Result<bool, AppError> {
        let row: Option<(u64,)> = sqlx::query_as("SELECT id FROM categories WHERE id = ?")
            .bind(category_id)
            .fetch_optional(&self.pool)
            .await?;
        Ok(row.is_some())
    }

    pub async fn find_by_id(&self, id: u64) -> Result<Option<ProductWithCategoryRow>, AppError> {
        let row = sqlx::query_as::<_, ProductWithCategoryRow>(
            "SELECT p.id, p.sku, p.name, p.description, p.category_id,
                    c.name AS category_name, p.price, p.stock, p.is_active,
                    p.created_at, p.updated_at
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             WHERE p.id = ?",
        )
        .bind(id)
        .fetch_optional(&self.pool)
        .await?;
        Ok(row)
    }

    pub async fn list(
        &self,
        q: &ProductListQuery,
    ) -> Result<(Vec<ProductWithCategoryRow>, u64), AppError> {
        let page = q.page.unwrap_or(1).max(1);
        let per_page = q.per_page.unwrap_or(10).clamp(1, 100);
        let offset = (page - 1) * per_page;

        let mut count_qb = QueryBuilder::new("SELECT COUNT(*) FROM products p WHERE 1=1");
        let mut data_qb = QueryBuilder::new(
            "SELECT p.id, p.sku, p.name, p.description, p.category_id,
                    c.name AS category_name, p.price, p.stock, p.is_active,
                    p.created_at, p.updated_at
             FROM products p
             INNER JOIN categories c ON c.id = p.category_id
             WHERE 1=1",
        );

        if let Some(ref search) = q.search {
            let s = search.trim();
            if !s.is_empty() {
                let like = format!("%{s}%");
                count_qb
                    .push(" AND (p.name LIKE ")
                    .push_bind(like.clone())
                    .push(" OR p.sku LIKE ")
                    .push_bind(like.clone())
                    .push(")");
                data_qb
                    .push(" AND (p.name LIKE ")
                    .push_bind(like.clone())
                    .push(" OR p.sku LIKE ")
                    .push_bind(like)
                    .push(")");
            }
        }
        if let Some(cat_id) = q.category_id {
            count_qb.push(" AND p.category_id = ").push_bind(cat_id);
            data_qb.push(" AND p.category_id = ").push_bind(cat_id);
        }

        let total: (i64,) = count_qb.build_query_as().fetch_one(&self.pool).await?;

        // Whitelist kolom sorting agar aman dari SQL injection
        let order_by = match q.sort.as_deref() {
            Some("price_asc") => " ORDER BY p.price ASC, p.id DESC",
            Some("price_desc") => " ORDER BY p.price DESC, p.id DESC",
            Some("name_asc") => " ORDER BY p.name ASC",
            _ => " ORDER BY p.id DESC",
        };

        data_qb
            .push(order_by)
            .push(" LIMIT ")
            .push_bind(per_page as i64)
            .push(" OFFSET ")
            .push_bind(offset as i64);

        let rows = data_qb
            .build_query_as::<ProductWithCategoryRow>()
            .fetch_all(&self.pool)
            .await?;

        Ok((rows, total.0.max(0) as u64))
    }

    pub async fn create_with_tx(
        &self,
        sku: &str,
        name: &str,
        description: &str,
        category_id: u64,
        price: Decimal,
        stock: i32,
        is_active: bool,
    ) -> Result<ProductWithCategoryRow, AppError> {
        let mut tx = self.pool.begin().await?;

        let cat_exists: Option<(u64,)> =
            sqlx::query_as("SELECT id FROM categories WHERE id = ?")
                .bind(category_id)
                .fetch_optional(&mut *tx)
                .await?;
        if cat_exists.is_none() {
            return Err(AppError::single_validation(
                "category_id",
                "Kategori tidak ditemukan",
            ));
        }

        let res = sqlx::query(
            "INSERT INTO products (sku, name, description, category_id, price, stock, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?)",
        )
        .bind(sku)
        .bind(name)
        .bind(description)
        .bind(category_id)
        .bind(price)
        .bind(stock)
        .bind(is_active)
        .execute(&mut *tx)
        .await?;

        let new_id = res.last_insert_id();
        tx.commit().await?;

        self.find_by_id(new_id)
            .await?
            .ok_or_else(|| AppError::NotFound("Produk gagal dimuat setelah dibuat".to_string()))
    }

    #[allow(clippy::too_many_arguments)]
    pub async fn update_full(
        &self,
        id: u64,
        sku: &str,
        name: &str,
        description: &str,
        category_id: u64,
        price: Decimal,
        stock: i32,
        is_active: bool,
    ) -> Result<ProductWithCategoryRow, AppError> {
        let res = sqlx::query(
            "UPDATE products
             SET sku = ?, name = ?, description = ?, category_id = ?, price = ?, stock = ?, is_active = ?
             WHERE id = ?",
        )
        .bind(sku)
        .bind(name)
        .bind(description)
        .bind(category_id)
        .bind(price)
        .bind(stock)
        .bind(is_active)
        .bind(id)
        .execute(&self.pool)
        .await?;

        if res.rows_affected() == 0 {
            return Err(AppError::NotFound("Produk tidak ditemukan".to_string()));
        }

        self.find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("Produk tidak ditemukan".to_string()))
    }

    pub async fn delete(&self, id: u64) -> Result<bool, AppError> {
        let res = sqlx::query("DELETE FROM products WHERE id = ?")
            .bind(id)
            .execute(&self.pool)
            .await?;
        Ok(res.rows_affected() > 0)
    }
}
