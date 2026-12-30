export interface ReportFile {
    path: string;
    title: string;
    updated: number;
}

export interface Repo {
    name: string;
    files: ReportFile[];
}
