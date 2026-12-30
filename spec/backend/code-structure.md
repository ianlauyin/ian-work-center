# Code structure

- Each feature of the API is one file directly in `app/backend/src/router/api/`: `log.rs`, `report.rs`, and `todo.rs`. The file has the routes and the handlers of the feature.
- Each type that a request or a response uses is in `app/backend/src/shared_type/`: `log.rs`, `report.rs`, and `todo.rs`. Only the structs of one handler, such as `EventsResponse`, are in the route file. `ian-lint` compares the folder with the frontend. See `../frontend/app-structure.md`.
- Each field name of a shared type is one word, so the JSON keys are the same as the field names.
- The event query makes the keys of an event in PostgreSQL, so an event keeps the column names, such as `latency_ms` and `error_message`.
- The message of each exception that the client can read is a constant in `app/backend/src/error_message.rs`. A message has no value from the request, from a file, or from an error. An exception with the code `INTERNAL_ERROR` has its message inline, because the client does not get that message.
- The tests are in `app/backend/src/tests/`. A function there that is not a test has `#[cfg(test)]`, so `no-panic` of `ian-lint` does not check it.
