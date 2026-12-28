# App

The app has the page routes, the nav, and the app name.

- The build writes to `app/backend/frontend/dist`, because the server starts in `app/backend/` and reads `frontend/dist` from its working folder.
- The app does not call `Logger.init`, so it sends no log event. A page hook records an event in `Logger`: a development build prints it to the console, and a production build keeps a maximum of 1,000 events in memory.
- The page reloads when `GET /version` returns a different version.
