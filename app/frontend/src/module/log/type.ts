import type {LogEvent} from "util/log-event";

export interface LogStore {
    servers: string[];
    apps: string[];
    events: LogEvent[];
    total: number;
}
