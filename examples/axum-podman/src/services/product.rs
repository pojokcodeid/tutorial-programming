use crate::dto::common::{PaginatedResponse, PaginationMeta};
use crate::dto::product::{
    CategoryResponse, CreateCategoryRequest, CreateProductRequest, PatchProductRequest,
    ProductListQuery, ProductResponse, UpdateProductRequest,
};
use crate::errors::AppError;
use crate::models::product::ProductWithCategoryRow;
use crate::repositories::product::ProductRepository;

#[derive(Clone)]
pub struct ProductService {
    repo: ProductRepository,
}

impl ProductService {
    pub fn new(repo: ProductRepository) -> Self {
        Self { repo }
    }

    pub async fn list_categories(&self) -> Result<Vec<CategoryResponse>, AppError> {
        let rows = self.repo.list_categories().await?;
        Ok(rows
            .into_iter()
            .map(|c| CategoryResponse {
                id: c.id,
                name: c.name,
                slug: c.slug,
                created_at: c.created_at,
            })
            .collect())
    }

    pub async fn create_category(
        &self,
        req: CreateCategoryRequest,
    ) -> Result<CategoryResponse, AppError> {
        let row = self
            .repo
            .create_category(req.name.trim(), req.slug.trim())
            .await?;
        Ok(CategoryResponse {
            id: row.id,
            name: row.name,
            slug: row.slug,
            created_at: row.created_at,
        })
    }

    pub async fn list(
        &self,
        q: ProductListQuery,
    ) -> Result<PaginatedResponse<ProductResponse>, AppError> {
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

    pub async fn get(&self, id: u64) -> Result<ProductResponse, AppError> {
        let row = self
            .repo
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("Produk tidak ditemukan".to_string()))?;
        Ok(to_dto(row))
    }

    pub async fn create(&self, req: CreateProductRequest) -> Result<ProductResponse, AppError> {
        let row = self
            .repo
            .create_with_tx(
                req.sku.trim(),
                req.name.trim(),
                req.description.as_deref().unwrap_or(""),
                req.category_id,
                req.price,
                req.stock,
                req.is_active.unwrap_or(true),
            )
            .await?;
        Ok(to_dto(row))
    }

    pub async fn update(
        &self,
        id: u64,
        req: UpdateProductRequest,
    ) -> Result<ProductResponse, AppError> {
        if !self.repo.category_exists(req.category_id).await? {
            return Err(AppError::single_validation(
                "category_id",
                "Kategori tidak ditemukan",
            ));
        }

        let row = self
            .repo
            .update_full(
                id,
                req.sku.trim(),
                req.name.trim(),
                req.description.as_deref().unwrap_or(""),
                req.category_id,
                req.price,
                req.stock,
                req.is_active,
            )
            .await?;
        Ok(to_dto(row))
    }

    pub async fn patch(
        &self,
        id: u64,
        req: PatchProductRequest,
    ) -> Result<ProductResponse, AppError> {
        let existing = self
            .repo
            .find_by_id(id)
            .await?
            .ok_or_else(|| AppError::NotFound("Produk tidak ditemukan".to_string()))?;

        let category_id = req.category_id.unwrap_or(existing.category_id);
        if req.category_id.is_some() && !self.repo.category_exists(category_id).await? {
            return Err(AppError::single_validation(
                "category_id",
                "Kategori tidak ditemukan",
            ));
        }

        let row = self
            .repo
            .update_full(
                id,
                &existing.sku,
                req.name.as_deref().map(str::trim).unwrap_or(&existing.name),
                req.description.as_deref().unwrap_or(&existing.description),
                category_id,
                req.price.unwrap_or(existing.price),
                req.stock.unwrap_or(existing.stock),
                req.is_active.unwrap_or(existing.is_active),
            )
            .await?;
        Ok(to_dto(row))
    }

    pub async fn delete(&self, id: u64) -> Result<(), AppError> {
        if !self.repo.delete(id).await? {
            return Err(AppError::NotFound("Produk tidak ditemukan".to_string()));
        }
        Ok(())
    }
}

fn to_dto(p: ProductWithCategoryRow) -> ProductResponse {
    ProductResponse {
        id: p.id,
        sku: p.sku,
        name: p.name,
        description: p.description,
        category_id: p.category_id,
        category_name: p.category_name,
        price: p.price,
        stock: p.stock,
        is_active: p.is_active,
        created_at: p.created_at,
        updated_at: p.updated_at,
    }
}
