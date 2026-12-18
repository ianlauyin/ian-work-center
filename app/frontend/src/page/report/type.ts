import type {ReportReposListResponse} from "api/services/report/repos/list";

export type Repo = ReportReposListResponse;

export interface ReportPageStore {
    repos: Repo[];
    message: string;
    failed: boolean;
    loading: boolean;
    repo: string;
    selected: string;
}
