use axum::{routing::get, Router};

use crate::app::state::AppState;
use crate::handlers::product;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(product::list_products).post(product::create_product))
        .route(
            "/{id}",
            get(product::get_product)
                .put(product::update_product)
                .patch(product::patch_product)
                .delete(product::delete_product),
        )
}

pub fn category_router() -> Router<AppState> {
    Router::new().route(
        "/",
        get(product::list_categories).post(product::create_category),
    )
}
