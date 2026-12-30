# Refactor report

Use this skill to write the report of a refactor (`AGENTS.md` § Report). The content is the changed scope and, for each code change, before and after, the reason for the change, and the side effect of the change. A UI change has snapshots to compare. The report has the look of the app in `app/frontend/`.

## Steps

1. Copy `skills/report/refactor/template.html` to the path of the report. The task gives the path. If it does not, use the path in `skills/report.md`. `<name>` in the next steps is the file name without `.html`.
2. Keep the `<style>` block as it is. Do not add a colour, a font or a new look.
3. Fill each section. Keep the order of the sections.
4. Put each image in the folder `<name>/`, next to the report.
5. Open the report in the app and look at it: `http://localhost:47322/report-file/ian-work-center/<file>`. `<file>` is the path of the report in `report/`.

## Rules

- The report is one HTML file with its CSS in the file. It has no script and no external file other than its images.
- Do not add a script. The app shows a report in an iframe that does not run scripts.
- Each snapshot uses the `thumb` and `zoom` links of the template, so a click enlarges it. Each `id` is unique in the page.
- Escape `<`, `>` and `&` in each code block.
- Before and after snapshots are side by side in one `ba shots` block, with a caption that tells the source of each.
- The before and after code shows only the important lines.
- The last section is Not checked.
- The template in `skills/report/debug-analysis/` has the same `<style>` block. Change the two together.
- The tokens in the template are a copy of `app/frontend/src/style/tokens.css` and `theme-dark.css`. When a token changes there, change the templates too.
