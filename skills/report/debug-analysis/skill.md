# Debug analysis report

Use this skill to write the report of a debug task or an analysis (`AGENTS.md` § Report). The content is all the possible causes, the related code, and the potential fix. The report has the look of the app in `app/frontend/`.

## Steps

1. Copy `skills/report/debug-analysis/template.html` to the path of the report. The task gives the path. If it does not, use the path in `skills/report.md`. `<name>` in the next steps is the file name without `.html`.
2. Keep the `<style>` block as it is. Do not add a colour, a font or a new look.
3. Fill each section. Keep the order of the sections.
4. Put each image in the folder `<name>/`, next to the report.
5. Open the report in the app and look at it: `http://localhost:47322/report-file/ian-work-center/<file>`. `<file>` is the path of the report in `report/`.

## Rules

- The report is one HTML file with its CSS in the file. It has no script and no external file other than its images.
- Do not add a script. The app shows a report in an iframe that does not run scripts.
- Each snapshot uses the `thumb` and `zoom` links of `skills/report/refactor/template.html`, so a click enlarges it. Each `id` is unique in the page.
- Escape `<`, `>` and `&` in each code block.
- The last section is Not checked.
- The template in `skills/report/refactor/` has the same `<style>` block. Change the two together.
- The tokens in the template are a copy of `app/frontend/src/style/tokens.css` and `theme-dark.css`. When a token changes there, change the templates too.
