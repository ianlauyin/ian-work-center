use axum::Json;
use axum::Router;
use axum::extract::Query;
use axum::extract::State;
use axum::http::header::CONTENT_TYPE;
use axum::response::IntoResponse;
use axum::routing::get;
use serde::Deserialize;

use ian_framework_rs::exception::Exception;

use crate::db::log;
use crate::db::log::EventQuery;
use crate::router::state::AppState;

pub(super) fn log() -> Router<AppState> {
    Router::new().route("/log/servers", get(servers)).route("/log/apps", get(apps)).route("/log/events", get(events))
}

async fn servers(State(state): State<AppState>) -> Json<Vec<String>> {
    Json(state.log_servers.iter().map(|server| server.name.clone()).collect())
}

#[derive(Deserialize)]
struct AppsRequest {
    server: String,
}

async fn apps(State(state): State<AppState>, Query(request): Query<AppsRequest>) -> Result<Json<Vec<String>>, Exception> {
    log::apps(&state.log_servers, &request.server).await.map(Json)
}

async fn events(State(state): State<AppState>, Query(query): Query<EventQuery>) -> Result<impl IntoResponse, Exception> {
    let events = log::events(&state.log_servers, &query).await?;
    Ok(([(CONTENT_TYPE, "application/json")], events))
}
