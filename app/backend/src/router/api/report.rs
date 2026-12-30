use axum::Json;
use axum::Router;
use axum::routing::get;

use crate::report;
use crate::router::state::AppState;
use crate::shared_type::report::Repo;

pub(super) fn report() -> Router<AppState> {
    Router::new().route("/report/repos", get(repos))
}

async fn repos() -> Json<Vec<Repo>> {
    Json(report::repos())
}
