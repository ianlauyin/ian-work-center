use std::fmt::Write as _;
use std::fs;
use std::time::Duration;

use serde::Deserialize;
use serde_json::Value;
use sqlx::AssertSqlSafe;
use sqlx::PgPool;
use sqlx::postgres::PgConnectOptions;
use sqlx::postgres::PgPoolOptions;

use ian_framework_rs::exception;
use ian_framework_rs::exception::Exception;
use ian_framework_rs::http::error_code;

use crate::config;
use crate::db;
use crate::env::ENV_FILE;
use crate::env::LOG_SERVERS_FILE;
use crate::error_message;

pub(crate) const PAGE_SIZE: i64 = 100;

const APPS: &str = "WITH RECURSIVE t AS (
    SELECT MIN(app) AS app FROM logs
    UNION ALL
    SELECT (SELECT MIN(app) FROM logs WHERE app > t.app) FROM t WHERE t.app IS NOT NULL
) SELECT app FROM t WHERE app IS NOT NULL";

const SORTS: [&str; 5] = ["ts", "action", "latency_ms", "level", "error_message"];

#[derive(Deserialize)]
pub(crate) struct EventQuery {
    pub(crate) server: String,
    pub(crate) app: String,
    pub(crate) page: i64,
    pub(crate) sort: String,
    pub(crate) desc: bool,
    pub(crate) filters: String,
}

#[derive(Deserialize)]
pub(crate) struct Filter {
    pub(crate) field: String,
    pub(crate) value: String,
}

pub(crate) struct LogServer {
    pub(crate) name: String,
    pub(crate) pool: Option<PgPool>,
}

pub(crate) fn servers() -> Vec<LogServer> {
    let conf: Value = fs::read_to_string(LOG_SERVERS_FILE).ok().and_then(|text| serde_json::from_str(&text).ok()).unwrap_or_default();
    let env = fs::read_to_string(ENV_FILE).unwrap_or_default();
    conf.as_object()
        .into_iter()
        .flatten()
        .map(|(name, db)| LogServer {
            name: name.clone(),
            pool: pool(db.as_str().unwrap_or_default(), &env),
        })
        .collect()
}

pub(crate) fn pool(db: &str, env: &str) -> Option<PgPool> {
    let url = config::env_file_value(env, db.strip_prefix("env:")?)?;
    let options: PgConnectOptions = url.parse().ok()?;
    Some(PgPoolOptions::new().max_connections(2).acquire_timeout(Duration::from_secs(10)).connect_lazy_with(options))
}

pub(crate) async fn apps(servers: &[LogServer], server: &str) -> Result<Vec<String>, Exception> {
    sqlx::query_scalar(APPS).fetch_all(pool_of(servers, server)?).await.map_err(db::failed)
}

pub(crate) async fn events(servers: &[LogServer], query: &EventQuery) -> Result<String, Exception> {
    let filters: Vec<Filter> = serde_json::from_str(&query.filters).map_err(|_err| exception!(code = error_code::BAD_REQUEST, error_message::BAD_FILTERS))?;
    let (sql, binds) = events_sql(query, &filters)?;
    let mut statement = sqlx::query_scalar(AssertSqlSafe(sql)).bind(&query.app);
    for bind in binds {
        statement = statement.bind(bind);
    }
    statement.fetch_one(pool_of(servers, &query.server)?).await.map_err(db::failed)
}

pub(crate) fn events_sql<'a>(query: &EventQuery, filters: &'a [Filter]) -> Result<(String, Vec<&'a str>), Exception> {
    if query.page < 1 {
        return Err(exception!(code = error_code::BAD_REQUEST, error_message::BAD_PAGE));
    }
    let sort = query.sort.as_str();
    if !SORTS.contains(&sort) {
        return Err(exception!(code = error_code::BAD_REQUEST, error_message::BAD_SORT));
    }
    let mut binds = Vec::new();
    let mut matches = "app = $1".to_owned();
    for filter in filters {
        let field = filter.field.as_str();
        let text = match field {
            "ts" => "to_char(ts, 'YYYY-MM-DD HH24:MI:SS')".to_owned(),
            "id" | "action" | "level" | "error_message" => field.to_owned(),
            "latency_ms" | "context" | "extra" => format!("{field}::text"),
            _ => {
                let (map, key) = field
                    .split_once('.')
                    .filter(|(map, _)| matches!(*map, "context" | "extra"))
                    .ok_or_else(|| exception!(code = error_code::BAD_REQUEST, error_message::BAD_FILTER_FIELD))?;
                binds.push(key);
                format!("{map} ->> ${}", binds.len() + 1)
            }
        };
        binds.push(filter.value.as_str());
        let _ = write!(matches, " AND strpos({text}, ${}) > 0", binds.len() + 1);
    }
    let dir = if query.desc { "DESC" } else { "ASC" };
    let offset = (query.page - 1).saturating_mul(PAGE_SIZE);
    Ok((
        format!(
            "SELECT json_build_object(
                'total', (SELECT COUNT(*) FROM logs WHERE {matches}),
                'events', (SELECT COALESCE(json_agg(e), '[]') FROM (
                    SELECT id, ts, action, latency_ms, level, context, extra, error_message FROM logs
                    WHERE {matches} ORDER BY {sort} {dir} NULLS LAST, seq {dir}
                    LIMIT {PAGE_SIZE} OFFSET {offset}) e))::text"
        ),
        binds,
    ))
}

fn pool_of<'a>(servers: &'a [LogServer], server: &str) -> Result<&'a PgPool, Exception> {
    servers
        .iter()
        .find(|item| item.name == server)
        .ok_or_else(|| exception!(code = error_code::BAD_REQUEST, error_message::UNKNOWN_LOG_SERVER))?
        .pool
        .as_ref()
        .ok_or_else(|| exception!(code = error_code::BAD_GATEWAY, error_message::LOG_SERVER_NOT_READY))
}
