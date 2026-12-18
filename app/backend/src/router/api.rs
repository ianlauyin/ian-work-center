mod log;
mod report;
mod todo;

use axum::Router;
use axum::middleware::from_fn;

use ian_framework_backend::http::middleware;

use crate::router::state::AppState;

pub(super) fn api(state: AppState) -> Router {
    Router::new()
        .merge(todo::todo())
        .merge(report::report())
        .merge(log::log())
        .layer(from_fn(middleware::require_same_origin))
        .layer(from_fn(middleware::disable_response_storage))
        .layer(from_fn(middleware::set_security_headers))
        .with_state(state)
}
