import {moduleState} from "ian-framework-fe";
import {createSignal, For} from "solid-js";
import {logPage} from "page/log/context";
import {cellText, filterFields, PAGE_SIZE, pageCount} from "util/log-event";
import type {JSX} from "@solidjs/web";
import type {LogFilter} from "page/log/type";
import type {LogEvent} from "util/ajax/shared-type";
import "./index.css";

const COLUMNS = ["ts", "action", "latency_ms", "level", "context", "extra", "error_message"];
const SORTS = ["ts", "action", "latency_ms", "level", "error_message"];

export function LogPage(): JSX.Element {
    return logPage.provide(() => <Content />);
}

function Content(): JSX.Element {
    const action = logPage.action;
    const state = logPage.state;
    const log = moduleState("log");
    const [field, setField] = createSignal("");
    const [value, setValue] = createSignal("");
    const pages = (): number => pageCount(log.total, PAGE_SIZE);
    const fields = (): string[] => [...new Set([...COLUMNS, ...filterFields(log.events)])];
    const status = (): string => {
        if (state.error) {
            return state.error;
        }
        if (state.loading) {
            return "Loading…";
        }
        if (log.servers.length === 0) {
            return "No log server in conf/log-servers.json.";
        }
        if (log.apps.length === 0) {
            return "No app in this log server.";
        }
        if (log.events.length === 0) {
            return "No event.";
        }
        const first = (state.page - 1) * PAGE_SIZE + 1;
        return `${first}–${first + log.events.length - 1} of ${log.total} events · Page ${state.page} of ${pages()}`;
    };
    const arrow = (column: string): string => {
        if (state.sort !== column) {
            return "";
        }
        return state.desc ? " ▼" : " ▲";
    };
    const openPage = (target: number): void => {
        if (!state.loading && target >= 1 && target <= pages()) {
            action.openPage(target);
        }
    };
    const addFilter = (event: SubmitEvent): void => {
        event.preventDefault();
        const name = field().trim();
        if (!(name && value())) {
            return;
        }
        action.addFilter(name, value());
        setField("");
        setValue("");
    };

    return (
        <div id="log-page">
            <h1>Logs</h1>
            <p class="g-note">
                Each tab is a log server in <code>conf/log-servers.json</code>. Each tab below it is an app in that log server. The time is in HKT. A filter keeps the events that contain the value in
                the field.
            </p>
            <div class="g-tabs" hidden={log.servers.length === 0}>
                <For each={log.servers}>
                    {(server: string): JSX.Element => (
                        <button type="button" class={{"g-on": state.server === server}} onClick={(): Promise<void> => action.openServer(server)}>
                            {server}
                        </button>
                    )}
                </For>
            </div>
            <div class="g-tabs log-page-apps" hidden={log.apps.length === 0}>
                <For each={log.apps}>
                    {(app: string): JSX.Element => (
                        <button type="button" class={{"g-on": state.app === app}} onClick={(): Promise<void> => action.openApp(app)}>
                            {app}
                        </button>
                    )}
                </For>
            </div>
            <form class="log-page-bar" onSubmit={addFilter}>
                <input
                    class="g-text-input log-page-input"
                    list="log-page-fields"
                    placeholder="Field"
                    autocomplete="off"
                    value={field()}
                    onInput={(event: InputEvent & {currentTarget: HTMLInputElement}): void => {
                        setField(event.currentTarget.value);
                    }}
                />
                <datalist id="log-page-fields">
                    <For each={fields()}>{(name: string): JSX.Element => <option value={name} />}</For>
                </datalist>
                <input
                    class="g-text-input log-page-input"
                    placeholder="Value"
                    autocomplete="off"
                    value={value()}
                    onInput={(event: InputEvent & {currentTarget: HTMLInputElement}): void => {
                        setValue(event.currentTarget.value);
                    }}
                />
                <button class="g-button" type="submit">
                    Add filter
                </button>
                <For each={state.filters}>
                    {(filter: LogFilter, index: () => number): JSX.Element => (
                        <span class="log-page-pill">
                            <b>{filter.field}</b>: {filter.value}
                            <button type="button" title="Remove filter" onClick={(): Promise<void> => action.removeFilter(index())}>
                                ×
                            </button>
                        </span>
                    )}
                </For>
            </form>
            <p class="log-page-bar">
                <button class="g-button" type="button" aria-disabled={state.loading || state.page <= 1 ? "true" : "false"} onClick={(): void => openPage(state.page - 1)}>
                    Previous
                </button>
                <button class="g-button" type="button" aria-disabled={state.loading || state.page >= pages() ? "true" : "false"} onClick={(): void => openPage(state.page + 1)}>
                    Next
                </button>
                <span class={state.error ? "g-error" : "g-note"}>{status()}</span>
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
            </p>
            <div class="log-page-list" hidden={log.apps.length === 0}>
                <table class="log-page-table">
                    <thead>
                        <tr>
                            <For each={COLUMNS}>
                                {(column: string): JSX.Element => (
                                    <th class={`log-page-cell log-page-column-${column}`}>
                                        {SORTS.includes(column) ? (
                                            <button type="button" class="log-page-sort" title="Sort" onClick={(): Promise<void> => action.sortBy(column)}>
                                                {column}
                                                {arrow(column)}
                                            </button>
                                        ) : (
                                            column
                                        )}
                                    </th>
                                )}
                            </For>
                        </tr>
                    </thead>
                    <tbody>
                        <For each={log.events}>
                            {(event: LogEvent): JSX.Element => (
                                <tr class={`log-page-${String(event.level)}`}>
                                    <For each={COLUMNS}>
                                        {(column: string): JSX.Element => <td class={`log-page-cell log-page-column-${column}`}>{cellText(event, {key: column, label: column})}</td>}
                                    </For>
                                </tr>
                            )}
                        </For>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
