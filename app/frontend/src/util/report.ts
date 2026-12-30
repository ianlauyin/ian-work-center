import type {Repo} from "util/ajax/shared-type/report";

const REPORT_REPO = "ian-work-center";

export type ReportFolder = "refactor" | "debug-analysis";

export interface ReportItem {
    path: string;
    name: string;
    url: string;
    title: string;
    updated: number;
}

export function reportPath(path: string): string {
    return `/report-file/${REPORT_REPO}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export function reportCopyPath(path: string): string {
    return `/${REPORT_REPO}/report/${path}`;
}

export function reportItems(repos: Repo[], folder: ReportFolder): ReportItem[] {
    const prefix = `${folder}/`;
    const files = repos.find(repo => repo.name === REPORT_REPO)?.files ?? [];
    return files
        .filter(file => file.path.startsWith(prefix))
        .map(file => ({
            path: file.path,
            name: file.path.slice(prefix.length),
            url: reportPath(file.path),
            title: file.title,
            updated: file.updated,
        }));
}
