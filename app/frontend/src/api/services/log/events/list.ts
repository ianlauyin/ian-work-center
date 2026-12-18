import {requestApiJson} from "ian-framework-frontend";

export interface LogEventsListEvent {
    [field: string]: unknown;
    id: string;
    ts: string;
    action: string;
    latency_ms: number;
    level: string;
    context: Record<string, unknown>;
    extra: Record<string, unknown>;
    error_message: string | null;
}

export interface LogEventsListRequest {
    server: string;
    app: string;
    page: number;
    sort: string;
    desc: boolean;
    filters: string;
}

export interface LogEventsListResponse {
    total: number;
    events: LogEventsListEvent[];
}

export function logEventsListRequest(request: LogEventsListRequest): Promise<LogEventsListResponse> {
    return requestApiJson("/log/events", "GET", request);
}
