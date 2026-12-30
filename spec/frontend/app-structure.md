# App structure

## Modules

- Only a module calls the API. The modules are `log`, `report`, and `todo` in `app/frontend/src/module/`, and `module/index.ts` registers them. `src/index.tsx` imports `./module` one time.
- A module store has the data of the API. A page store has only the state of the page, such as the open tab, the sort, the error text, and the loading flag.
- A page and its components read a module store with `moduleState`. A page context calls an action of a module through `this.appModules`.
- The `log` module writes only the result of its newest request, so a slow response of an old request does not replace newer data.

## Pages

- A page has `context.ts` and `type.ts` in `app/frontend/src/page/{page}/`, and `index.tsx` and `index.css` in its `Main` folder. `context.ts` has only the page class and `export const {page}Page = registerPage(...)`.
- The exported component of a page calls `{page}Page.provide`, and the `Content` component in the same file reads `{page}Page.action` and `{page}Page.state`.
- A page loads its data in `onEnter`. In `onLeave`, a page sets its store to the first state, and the `log` page and the `report` page also clear their module. Thus each visit starts with no data, the same as a reload.
- A function that a page hook calls before its first `await` does not call `flush`, because `flush` does nothing in an effect.

## Ajax files

- `app/frontend/src/util/ajax/api/` has one service file for each feature file in `app/backend/src/router/api/`, with the same name. An ajax function has the name `{file}{handler}Ajax`.
- `app/frontend/src/util/ajax/shared-type/` has the same files as `app/backend/src/shared_type/`: `log.ts`, `report.ts`, and `todo.ts`. Each type has the same name and the same fields as the backend struct.
- The response of `GET /log/events` is `EventsResponse` in the two files `log.rs` and `log.ts`. An event is an object with unknown keys, because PostgreSQL makes its JSON. `ian-lint` does not compare it. The app names that type `LogEvent`, in `util/log-event.ts`.
- `app/frontend/src/util/ajax/error-message.ts` has the `ErrorMessage` enum, with one value for each constant in `app/backend/src/error_message.rs`. The app shows the message of an error as it is.

## Tests

- The tests are in `app/frontend/test/`, with the folder path of their source in `src/`.
- A page test replaces `registerPage` with a function that returns the page class, so each test makes a new page. It uses the real module and replaces the ajax functions.
