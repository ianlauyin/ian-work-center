import {Module} from "ian-framework-fe";
import {reportReposAjax} from "util/ajax/api/report";
import type {ReportStore} from "./type";

export class ReportModule extends Module<ReportStore, "report"> {
    protected initialStore(): ReportStore {
        return {repos: []};
    }

    async load(): Promise<void> {
        const repos = await reportReposAjax();
        this.setState(state => {
            state.repos = repos;
        });
    }

    clear(): void {
        this.setState(state => {
            state.repos = [];
        });
    }
}
