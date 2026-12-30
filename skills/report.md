# Report

- Before you write a report, read the skill of its type and use its template:
  - A refactor: `skills/report/refactor/skill.md`.
  - A debug task or an analysis: `skills/report/debug-analysis/skill.md`.

## Path

If the task gives a path for the report, use that path. If not, use the path of the type:

- Refactor: `report/refactor/<date>/<time>-<work>.html`
- Debug analysis: `report/debug-analysis/<date>/<time>-<work>.html`

Put any other HTML file that does not use a template in `report/others/<timestamp>-<work>.html`.

The Report page of the app does not show `report/others/`.

The parts of the path:

- `report/` is always the folder in `ian-work-center`, also when the work is in a different repo.
- `<date>` and `<time>` are the local date and time of the start of the report, as `YYYYMMDD` and `HHmm`. `<timestamp>` is the two together, as `YYYYMMDD-HHmm`.
- `<work>` is a short name of the work in kebab-case, such as `login-form`.
