export enum ErrorMessage {
    UnknownLogServer = "unknown log server",
    LogServerNotReady = "the log server needs env:NAME in conf/log-servers.json and a database URL for NAME in .env",
    DatabaseFailed = "database failed",
    BadFilters = "bad filters",
    BadPage = "bad page",
    BadSort = "bad sort",
    BadFilterField = "bad filter field",
}
