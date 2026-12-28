import {moduleState} from "ian-framework-fe";
import {For} from "solid-js";
import {reportPage} from "page/report/context";
import {reportPath, reportTree} from "util/report";
import type {JSX} from "@solidjs/web";
import type {Repo} from "util/ajax/shared-type";
import type {ReportNode} from "util/report";
import "./index.css";

export function ReportPage(): JSX.Element {
    return reportPage.provide(() => <Content />);
}

function Content(): JSX.Element {
    const action = reportPage.action;
    const state = reportPage.state;
    const report = moduleState("report");
    const tree = (): ReportNode[] => reportTree(report.repos.find(repo => repo.name === state.repo)?.files ?? []);
    const url = (): string => (state.selected ? reportPath(state.repo, state.selected) : "");

    return (
        <div id="report-page">
            <h1>Report</h1>
            <p class="g-note">
                Each tab is a repo that has a <code>report/</code> folder. The list shows each <code>.html</code> file in a folder of it.
            </p>
            <p class="report-page-bar">
                <button
                    class="g-button"
                    type="button"
                    aria-disabled={state.loading ? "true" : "false"}
                    onClick={(): void => {
                        if (!state.loading) {
                            action.load();
                        }
                    }}
                >
                    Sync
                </button>
                <span class={state.failed ? "g-error" : "g-note"}>{state.message}</span>
                <a href={url()} target="_blank" rel="noopener" hidden={!url()}>
                    Open in a new tab
                </a>
            </p>
            <div class="g-tabs" hidden={report.repos.length === 0}>
                <For each={report.repos}>
                    {(repo: Repo): JSX.Element => (
                        <button type="button" class={{"g-on": state.repo === repo.name}} onClick={(): void => action.openRepo(repo.name)}>
                            {repo.name} <span class="g-note">{repo.files.length}</span>
                        </button>
                    )}
                </For>
            </div>
            <p class="g-note" hidden={report.repos.length === 0 || tree().length > 0}>
                No report here.
            </p>
            <div class="report-page-tree" hidden={tree().length === 0}>
                <Tree nodes={tree()} selected={state.selected} onSelect={(path: string): void => action.select(path)} />
            </div>
            {url() ? <iframe class="report-page-frame" sandbox="allow-same-origin allow-popups" src={url()} title="Report" /> : null}
        </div>
    );
}

function Tree(props: {nodes: ReportNode[]; selected: string; onSelect: (path: string) => void}): JSX.Element {
    return (
        <ul class="report-page-branch">
            <For each={props.nodes}>
                {(node: ReportNode): JSX.Element => (
                    <li>
                        {node.path ? (
                            <button type="button" class={{"report-page-file": true, "report-page-open": props.selected === node.path}} onClick={(): void => props.onSelect(node.path)}>
                                {node.name} <span class="g-note">{node.title}</span>
                            </button>
                        ) : (
                            <>
                                <div class="report-page-folder">{node.name}</div>
                                <Tree nodes={node.children} selected={props.selected} onSelect={props.onSelect} />
                            </>
                        )}
                    </li>
                )}
            </For>
        </ul>
    );
}
