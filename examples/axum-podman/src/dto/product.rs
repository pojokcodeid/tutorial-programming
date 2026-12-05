use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};

use crate::dto::common::{add_error, ValidateInput};
use crate::errors::ValidationMap;

#[derive(Debug, Deserialize, IntoParams)]
pub struct ProductListQuery {
    pub page: Option<u64>,
    pub per_page: Option<u64>,
    pub search: Option<String>,
    pub category_id: Option<u64>,
    pub sort: Option<String>,
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct CreateProductRequest {
    pub sku: String,
    pub name: String,
    pub description: Option<String>,
    pub category_id: u64,
    #[schema(value_type = String, example = "150000.00")]
    pub price: Decimal,
    pub stock: i32,
    pub is_active: Option<bool>,
}

impl ValidateInput for CreateProductRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if self.sku.trim().len() < 3 {
            add_error(&mut errors, "sku", "SKU minimal 3 karakter");
        }
        if self.name.trim().len() < 2 {
            add_error(&mut errors, "name", "Nama produk minimal 2 karakter");
        }
        if self.category_id == 0 {
            add_error(&mut errors, "category_id", "Kategori wajib dipilih");
        }
        if self.price <= Decimal::ZERO {
            add_error(&mut errors, "price", "Harga harus lebih besar dari 0");
        }
        if self.stock < 0 {
            add_error(&mut errors, "stock", "Stok tidak boleh negatif");
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct UpdateProductRequest {
    pub sku: String,
    pub name: String,
    pub description: Option<String>,
    pub category_id: u64,
    #[schema(value_type = String, example = "175000.00")]
    pub price: Decimal,
    pub stock: i32,
    pub is_active: bool,
}

impl ValidateInput for UpdateProductRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if self.sku.trim().len() < 3 {
            add_error(&mut errors, "sku", "SKU minimal 3 karakter");
        }
        if self.name.trim().len() < 2 {
            add_error(&mut errors, "name", "Nama produk minimal 2 karakter");
        }
        if self.price <= Decimal::ZERO {
            add_error(&mut errors, "price", "Harga harus lebih besar dari 0");
        }
        if self.stock < 0 {
            add_error(&mut errors, "stock", "Stok tidak boleh negatif");
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Deserialize, ToSchema)]
pub struct PatchProductRequest {
    pub name: Option<String>,
    pub description: Option<String>,
    pub category_id: Option<u64>,
    #[schema(value_type = Option<String>, example = "180000.00")]
    pub price: Option<Decimal>,
    pub stock: Option<i32>,
    pub is_active: Option<bool>,
}

impl ValidateInput for PatchProductRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if let Some(ref name) = self.name {
            if name.trim().len() < 2 {
                add_error(&mut errors, "name", "Nama produk minimal 2 karakter");
            }
        }
        if let Some(price) = self.price {
            if price <= Decimal::ZERO {
                add_error(&mut errors, "price", "Harga harus lebih besar dari 0");
            }
        }
        if let Some(stock) = self.stock {
            if stock < 0 {
                add_error(&mut errors, "stock", "Stok tidak boleh negatif");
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
pub struct CreateCategoryRequest {
    pub name: String,
    pub slug: String,
}

impl ValidateInput for CreateCategoryRequest {
    fn validate_input(&self) -> Result<(), ValidationMap> {
        let mut errors = ValidationMap::new();
        if self.name.trim().len() < 2 {
            add_error(&mut errors, "name", "Nama kategori minimal 2 karakter");
        }
        if self.slug.trim().len() < 2 || self.slug.contains(' ') {
            add_error(&mut errors, "slug", "Slug minimal 2 karakter tanpa spasi");
        }
        if errors.is_empty() {
            Ok(())
        } else {
            Err(errors)
        }
    }
}

#[derive(Debug, Serialize, ToSchema)]
pub struct ProductResponse {
    pub id: u64,
    pub sku: String,
    pub name: String,
    pub description: String,
    pub category_id: u64,
    pub category_name: String,
    #[schema(value_type = String, example = "150000.00")]
    pub price: Decimal,
    pub stock: i32,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct CategoryResponse {
    pub id: u64,
    pub name: String,
    pub slug: String,
    pub created_at: DateTime<Utc>,
}
