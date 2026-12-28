# Code structure

- Each feature of the API is one file directly in `app/backend/src/router/api/`: `log.rs`, `report.rs`, and `todo.rs`. The file has the routes and the handlers of the feature.
- The JSON types of a handler are in the file that makes the data: `db/todo.rs` and `report.rs`. Each of them has `rename_all = "camelCase"`. Each field name is one word, so the JSON keys are the same as the field names.
- The event query makes the keys of an event in PostgreSQL, so an event keeps the column names, such as `latency_ms` and `error_message`.
- The message of each exception that the client can read is a constant in `app/backend/src/error_message.rs`. A message has no value from the request, from a file, or from an error. An exception with the code `INTERNAL_ERROR` has its message inline, because the client does not get that message.
- The tests are in `app/backend/src/tests/`. A function there that is not a test has `#[cfg(test)]`, so `no-panic` of `ian-lint` does not check it.
