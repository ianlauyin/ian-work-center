export interface Card {
    title: string;
    detail: string;
    deadline: string;
}

export interface Lists {
    pending: Card[];
    ongoing: Card[];
    reviewing: Card[];
}

export interface ReportFile {
    path: string;
    title: string;
    updated: number;
}

export interface Repo {
    name: string;
    files: ReportFile[];
}

export type LogEvent = Record<string, unknown>;

export interface EventQuery {
    server: string;
    app: string;
    page: number;
    sort: string;
    desc: boolean;
    filters: string;
}
