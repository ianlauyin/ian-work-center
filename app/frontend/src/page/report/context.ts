import {moduleState, PageContext, registerPage} from "ian-framework-fe";
import {flush} from "solid-js";
import {didCopy} from "util/didCopy";
import {reason} from "util/reason";
import {reportCopyPath, reportItems} from "util/report";
import type {ReportItem} from "util/report";
import type {ReportPageStore} from "./type";

class ReportPage extends PageContext<ReportPageStore> {
    protected readonly name = "report";
    protected override tickInterval = 10_000;

    protected override initialState(): ReportPageStore {
        return {
            folder: "refactor",
            message: "Loading…",
            failed: false,
            selected: "",
            copied: false,
        };
    }

    protected override onEnter(params: {folder?: string}): Promise<void> {
        this.setState(state => {
            state.folder = params.folder === "debug-analysis" ? "debug-analysis" : "refactor";
        });
        return this.load();
    }

    protected override onTick(): Promise<void> {
        return this.load();
    }

    protected override onLeave(): void {
        this.appModules.report.clear();
        this.setState(state => {
            Object.assign(state, this.initialState());
        });
    }

    get reports(): ReportItem[] {
        return reportItems(moduleState("report").repos, this.state.folder);
    }

    get report(): ReportItem | undefined {
        return this.reports.find(report => report.url === this.state.selected);
    }

    async load(): Promise<void> {
        try {
            await this.appModules.report.load();
            flush();
            const {reports} = this;
            this.setState(state => {
                state.message = reports.length > 0 ? "" : "No report.";
                state.failed = false;
                if (reports.every(report => report.url !== state.selected)) {
                    state.selected = reports.reduce<ReportItem | undefined>((newest, report) => (newest && newest.updated >= report.updated ? newest : report), undefined)?.url ?? "";
                    state.copied = false;
                }
            });
        } catch (error) {
            this.setState(state => {
                state.message = `Failed to load the reports: ${reason(error)}`;
                state.failed = true;
            });
        }
        flush();
    }

    select(url: string): void {
        this.setState(state => {
            state.selected = url;
            state.copied = false;
        });
        flush();
    }

    async copyPath(): Promise<void> {
        const {report} = this;
        if (!report) {
            return;
        }
        const isCopied = await didCopy(reportCopyPath(report.path));
        this.setState(state => {
            if (isCopied) {
                state.copied = true;
            } else {
                state.message = "Copy failed, the browser denied the clipboard.";
                state.failed = true;
            }
        });
        flush();
    }
}

export const reportPage = registerPage(new ReportPage());
