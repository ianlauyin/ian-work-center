import {moduleState, PageContext, registerPage} from "ian-framework-fe";
import {flush} from "solid-js";
import {reason} from "util/reason";
import type {ReportFile} from "util/ajax/shared-type";
import type {ReportPageStore} from "./type";

class ReportPage extends PageContext<ReportPageStore> {
    protected readonly name = "report";

    protected override initialState(): ReportPageStore {
        return {
            message: "Loading…",
            failed: false,
            loading: false,
            repo: "",
            selected: "",
        };
    }

    protected override onEnter(): Promise<void> {
        return this.load();
    }

    protected override onLeave(): void {
        this.appModules.report.clear();
        this.setState(state => {
            Object.assign(state, this.initialState());
        });
    }

    async load(): Promise<void> {
        this.setState(state => {
            state.loading = true;
        });
        try {
            await this.appModules.report.load();
            this.setState(state => {
                state.message = moduleState("report").repos.length > 0 ? "" : "No report folder.";
                state.failed = false;
                state.loading = false;
                this.settle(state);
            });
        } catch (error) {
            this.setState(state => {
                state.message = `Failed to load the reports: ${reason(error)}`;
                state.failed = true;
                state.loading = false;
            });
        }
        flush();
    }

    openRepo(name: string): void {
        this.setState(state => {
            state.repo = name;
            this.settle(state);
        });
        flush();
    }

    select(path: string): void {
        this.setState(state => {
            state.selected = path;
        });
        flush();
    }

    private settle(state: ReportPageStore): void {
        const {repos} = moduleState("report");
        const repo = repos.find(value => value.name === state.repo) ?? repos[0];
        const files = repo?.files ?? [];
        state.repo = repo?.name ?? "";
        if (files.every(file => file.path !== state.selected)) {
            state.selected = files.reduce<ReportFile | undefined>((newest, file) => (newest && newest.updated >= file.updated ? newest : file), undefined)?.path ?? "";
        }
    }
}

export const reportPage = registerPage(new ReportPage());
