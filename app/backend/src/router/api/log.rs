use axum::Json;
use axum::Router;
use axum::extract::Query;
use axum::extract::State;
use axum::routing::get;
use serde::Deserialize;
use serde::Serialize;
use serde_json::value::RawValue;

use ian_framework_rs::exception;
use ian_framework_rs::exception::Exception;
use ian_framework_rs::http::error_code;

use crate::db::log;
use crate::error_message;
use crate::router::state::AppState;
use crate::shared_type::log::EventQuery;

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

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct EventsResponse {
    total: i64,
    events: Box<RawValue>,
}

async fn events(State(state): State<AppState>, Query(query): Query<EventQuery>) -> Result<Json<EventsResponse>, Exception> {
    let text = log::events(&state.log_servers, &query).await?;
    let events = serde_json::from_str(&text).map_err(|err| exception!(code = error_code::BAD_GATEWAY, error_message::DATABASE_FAILED, source = err))?;
    Ok(Json(events))
}
