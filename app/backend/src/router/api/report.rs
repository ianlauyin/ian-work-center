use axum::Json;
use axum::Router;
use axum::routing::get;

use crate::report;
use crate::report::Repo;
use crate::router::state::AppState;

pub(super) fn report() -> Router<AppState> {
    Router::new().route("/report/repos", get(repos))
}

async fn repos() -> Json<Vec<Repo>> {
    Json(report::repos())
}
