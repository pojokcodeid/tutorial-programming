use sqlx::MySqlPool;
use std::sync::Arc;

use crate::config::AppConfig;
use crate::middleware::rate_limit::RateLimiter;
use crate::repositories::product::ProductRepository;
use crate::repositories::user::UserRepository;
use crate::services::auth::AuthService;
use crate::services::product::ProductService;
use crate::services::user::UserService;

#[derive(Clone)]
pub struct AppState {
    pub config: Arc<AppConfig>,
    pub db: MySqlPool,
    pub auth_service: Arc<AuthService>,
    pub user_service: Arc<UserService>,
    pub product_service: Arc<ProductService>,
    pub rate_limiter: RateLimiter,
}

impl AppState {
    pub fn new(config: AppConfig, db: MySqlPool) -> Self {
        let user_repo = UserRepository::new(db.clone());
        let product_repo = ProductRepository::new(db.clone());

        let auth_service = Arc::new(AuthService::new(user_repo.clone(), config.clone()));
        let user_service = Arc::new(UserService::new(user_repo));
        let product_service = Arc::new(ProductService::new(product_repo));
        let rate_limiter = RateLimiter::new(config.rate_limit_per_minute);

        Self {
            config: Arc::new(config),
            db,
            auth_service,
            user_service,
            product_service,
            rate_limiter,
        }
    }
}
