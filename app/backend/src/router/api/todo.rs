use axum::Json;
use axum::Router;
use axum::extract::State;
use axum::routing::get;

use ian_framework_rs::exception::Exception;

use crate::db::todo;
use crate::router::state::AppState;
use crate::shared_type::todo::Lists;

pub(super) fn todo() -> Router<AppState> {
    Router::new().route("/todo/cards", get(cards).put(replace_cards))
}

async fn cards(State(state): State<AppState>) -> Result<Json<Lists>, Exception> {
    todo::list(&state.db).await.map(Json)
}

async fn replace_cards(State(state): State<AppState>, Json(lists): Json<Lists>) -> Result<Json<()>, Exception> {
    todo::replace(&state.db, &lists).await.map(Json)
}
