use axum::Json;
use axum::extract::State;

use ian_framework_backend::app_error::AppError;

use crate::db::todo;
use crate::db::todo::Lists;
use crate::router::state::AppState;

pub(super) async fn list(State(state): State<AppState>) -> Result<Json<Lists>, AppError> {
    todo::list(&state.db).await.map(Json)
}
