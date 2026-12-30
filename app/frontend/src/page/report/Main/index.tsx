import {For} from "solid-js";
import {reportPage} from "page/report/context";
import {reportCopyPath} from "util/report";
import type {JSX} from "@solidjs/web";
import type {ReportItem} from "util/report";
import "./index.css";

export function ReportPage(): JSX.Element {
    return reportPage.provide(() => <Content />);
}

function Content(): JSX.Element {
    const action = reportPage.action;
    const state = reportPage.state;

    return (
        <div id="report-page">
            <h1>{state.folder === "refactor" ? "Refactor" : "Debug Analysis"}</h1>
            <p class={state.failed ? "g-error" : "g-note"}>
                {state.message || (
                    <>
                        The <code>.html</code> files of <code>report/{state.folder}/</code>.
                    </>
                )}
            </p>
            <div class="report-page-panes" hidden={state.reports.length === 0}>
                <ul class="report-page-list">
                    <For each={state.reports}>
                        {(report: ReportItem): JSX.Element => (
                            <li>
                                <button type="button" class={{"report-page-file": true, "report-page-open": state.selected === report.url}} onClick={(): void => action.select(report.url)}>
                                    <span class="report-page-title">{report.title || report.name}</span>
                                    <span class="g-note">{report.name}</span>
                                </button>
                            </li>
                        )}
                    </For>
                </ul>
                {state.report ? (
                    <div class="report-page-report-pane">
                        <iframe class="report-page-frame" sandbox="allow-same-origin allow-popups" src={state.selected} title="Report" />
                        <p class="report-page-bar">
                            <code class="report-page-path">{reportCopyPath(state.report.path)}</code>
                            <button
                                class={{"report-page-copy": true, "report-page-copied": state.copied}}
                                type="button"
                                aria-label="Copy path"
                                title="Copy path"
                                onClick={(): Promise<void> => action.copyPath()}
                            >
                                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    {state.copied ? (
                                        <path d="M3 8.5l3.5 3.5L13 5" />
                                    ) : (
                                        <>
                                            <rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
                                            <path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2" />
                                        </>
                                    )}
                                </svg>
                            </button>
                        </p>
                    </div>
                ) : null}
            </div>
        </div>
    );
}
