use axum::extract::Query;
use axum::extract::State;
use axum::http::header::CONTENT_TYPE;
use axum::response::IntoResponse;

use ian_framework_backend::app_error::AppError;

use crate::db::log;
use crate::db::log::EventQuery;
use crate::router::state::AppState;

pub(super) async fn list(
    State(state): State<AppState>,
    Query(query): Query<EventQuery>,
) -> Result<impl IntoResponse, AppError> {
    let events = log::events(&state.log_servers, &query).await?;
    Ok(([(CONTENT_TYPE, "application/json")], events))
}
