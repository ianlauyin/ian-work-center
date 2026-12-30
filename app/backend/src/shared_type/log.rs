use serde::Deserialize;

#[derive(Deserialize)]
pub(crate) struct EventQuery {
    pub(crate) server: String,
    pub(crate) app: String,
    pub(crate) page: i64,
    pub(crate) sort: String,
    pub(crate) desc: bool,
    pub(crate) filters: String,
}
