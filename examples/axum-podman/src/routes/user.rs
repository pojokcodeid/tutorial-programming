use axum::{
    routing::{get, patch},
    Router,
};

use crate::app::state::AppState;
use crate::handlers::user;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(user::list_users).post(user::create_user))
        .route(
            "/{id}",
            get(user::get_user)
                .patch(user::update_user)
                .delete(user::delete_user),
        )
        .route("/{id}/status", patch(user::update_user))
}
