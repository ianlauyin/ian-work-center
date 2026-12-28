export type Stale = () => boolean;

export interface LogFilter {
    field: string;
    value: string;
}

export interface LogPageStore {
    server: string;
    app: string;
    page: number;
    sort: string;
    desc: boolean;
    filters: LogFilter[];
    error: string;
    loading: boolean;
}
