mod config;
mod db;
mod env;
mod report;
pub(crate) mod router;

#[cfg(test)]
mod tests;

use std::fs;
use std::io::{Write as _, stdout};

use tokio::net::TcpListener;

use ian_framework_backend::app_error;
use ian_framework_backend::app_error::AppError;
use ian_framework_backend::http::error_response;

use crate::db::Db;
use crate::db::log;
use crate::env::DATA_DIR;
use crate::router::state::AppState;

const ADDR: &str = "127.0.0.1:47322";

#[tokio::main]
async fn main() -> Result<(), AppError> {
    fs::create_dir_all(DATA_DIR).map_err(|e| {
        app_error!(
            code = error_response::INTERNAL_ERROR,
            format!("failed to create {DATA_DIR}: {e}")
        )
    })?;
    let db = Db::open(&format!("{DATA_DIR}/app.db")).await?;
    let listener = TcpListener::bind(ADDR).await.map_err(|e| {
        app_error!(
            code = error_response::INTERNAL_ERROR,
            format!("failed to bind {ADDR}: {e}")
        )
    })?;
    let _ = writeln!(stdout(), "listening on http://{ADDR}");
    axum::serve(
        listener,
        router::router(AppState {
            db,
            log_servers: log::servers().into(),
        }),
    )
    .await
    .map_err(|e| {
        app_error!(
            code = error_response::INTERNAL_ERROR,
            format!("server failed: {e}")
        )
    })
}
