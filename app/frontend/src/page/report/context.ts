import {reportReposListRequest} from "api/services/report/repos/list";
import {PageController} from "ian-framework-frontend";
import {flush} from "solid-js";
import {reason} from "util/error";
import type {Repo, ReportPageStore} from "./type";

const initialState: ReportPageStore = {
    repos: [],
    message: "Loading…",
    failed: false,
    loading: false,
    repo: "",
    selected: "",
};

const settle = (state: ReportPageStore): void => {
    const repo = state.repos.find(value => value.name === state.repo) ?? state.repos[0];
    const files = repo?.files ?? [];
    state.repo = repo?.name ?? "";
    if (files.every(file => file.path !== state.selected)) {
        state.selected = files.reduce<Repo["files"][number] | undefined>((newest, file) => (newest && newest.updated >= file.updated ? newest : file), undefined)?.path ?? "";
    }
};

export class ReportPageContext extends PageController<ReportPageStore> {
    protected readonly logName = "report";
    readonly store = this.state;
    private readonly setStore = this.setState;

    constructor() {
        super(structuredClone(initialState));
    }

    async load(): Promise<void> {
        this.setStore(state => {
            state.loading = true;
        });
        flush();
        try {
            const repos = await reportReposListRequest();
            this.setStore(state => {
                state.repos = repos;
                state.message = repos.length > 0 ? "" : "No report folder.";
                state.failed = false;
                state.loading = false;
                settle(state);
            });
        } catch (error) {
            this.setStore(state => {
                state.message = `Failed to load the reports: ${reason(error)}`;
                state.failed = true;
                state.loading = false;
            });
        }
        flush();
    }

    openRepo(name: string): void {
        this.setStore(state => {
            state.repo = name;
            settle(state);
        });
        flush();
    }

    select(path: string): void {
        this.setStore(state => {
            state.selected = path;
        });
        flush();
    }
}
