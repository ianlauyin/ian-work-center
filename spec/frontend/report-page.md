# Report page

The page shows the reports of one folder of `report/`. The nav has two links to it: `Refactor` and `Debug Analysis`.

- The page paths are `/reports/refactor` and `/reports/debug-analysis`. The last part of the path is the folder of `report/`.
- The two paths use the same page code. A change of the path clears the page and its module, as a different page does.
- The page does not show a file of `report/others/`.

## List

- The left part shows the `.html` files of the folder in `report/` of `ian-work-center`, as one list with no repo name. The page ignores the reports of the other repos in `GET /report/repos`.
- A report shows its title and its file name with the date folder. The page identifies a report by the URL of its file.
- The page selects the newest report.
- The page reads the reports when the user opens it and again each 10 seconds while it is open, also after a failed read. The page has no Sync button. It does not save the reports.
- A read keeps the open report when it still exists.
- When a read returns the same reports, the module keeps its data, so the list is not drawn again.

## Report

- The right part shows the open report in an iframe, with a bar below it. Refer to `report-iframe.md`.
- The bar shows the path of the report with a copy icon. The icon copies `/ian-work-center/report/<folder>/<date>/<file>`, the path from the folder that holds the repo.
- When the browser denies the clipboard API, as the embedded browser does, the copy uses a selection and `execCommand`.
- The page has no link to open a report in a new tab.
- The width of `main` has no limit on this page.
