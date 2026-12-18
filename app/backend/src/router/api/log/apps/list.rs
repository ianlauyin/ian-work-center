use axum::Json;
use axum::extract::Query;
use axum::extract::State;
use serde::Deserialize;

use ian_framework_backend::app_error::AppError;

use crate::db::log;
use crate::router::state::AppState;

#[derive(Deserialize)]
pub(super) struct Request {
    server: String,
}

pub(super) async fn list(
    State(state): State<AppState>,
    Query(request): Query<Request>,
) -> Result<Json<Vec<String>>, AppError> {
    log::apps(&state.log_servers, &request.server)
        .await
        .map(Json)
}
