import type {LogEvent} from "util/ajax/shared-type";

export interface LogStore {
    servers: string[];
    apps: string[];
    events: LogEvent[];
    total: number;
}
