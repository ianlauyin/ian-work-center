# Spec

A spec file holds only the key design decisions, the behaviour, and the requirements. Read the code for the implementation details. When you change the code or the design, update the spec in the same change.

Put a rule in one file only. When a rule applies to more than one feature, put it in the shared file and refer to that file.

## Backend

| File | Scope |
|---|---|
| `backend/server.md` | Local HTTP server, working folder, data paths, no log |
| `backend/code-structure.md` | Route files, JSON types, error messages, test place |
| `backend/routes.md` | Shared route rules: health, version, error bodies, SPA files, same-origin check |
| `backend/reports.md` | Report repos, report files, `conf/projects.json`, report file routes |
| `backend/todo.md` | TODO cards: replace of all cards, SQLite rows |
| `backend/log-db.md` | Log server DBs: `conf/log-servers.json`, connections, DB errors |
| `backend/log-routes.md` | Log routes: servers, apps, events, params, error codes |
| `backend/log-queries.md` | Log SQL queries: app scan, event page, filters, sort |

## Frontend

| File | Scope |
|---|---|
| `frontend/app.md` | Page routes, nav, build output, reload on a new version |
| `frontend/app-structure.md` | Modules, page contexts, ajax files, test place |
| `frontend/style.md` | Design tokens, light and dark sets |
| `frontend/report-page.md` | Report page: repo tabs, report tree, selection, read each 10 seconds |
| `frontend/report-iframe.md` | Report iframe: sandbox, new tab |
| `frontend/todo.md` | TODO board |
| `frontend/logs-page.md` | Logs page: server tabs, app subtabs, Sync |
| `frontend/logs-table.md` | Logs table: columns, sort, filters, pages |
