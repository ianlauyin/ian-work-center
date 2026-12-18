import {requestApiJson} from "ian-framework-frontend";

export interface ReportReposListResponse {
    name: string;
    files: {
        path: string;
        title: string;
        updated: number;
    }[];
}

export function reportReposListRequest(): Promise<ReportReposListResponse[]> {
    return requestApiJson("/report/repos", "GET");
}
