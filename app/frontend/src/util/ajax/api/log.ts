import {ajax} from "ian-framework-fe";
import type {EventQuery} from "util/ajax/shared-type";
import type {LogEvent} from "util/log-event";

interface EventsResponse {
    total: number;
    events: LogEvent[];
}

export function logServersAjax(): Promise<string[]> {
    return ajax("/log/servers", "GET");
}

export function logAppsAjax(server: string): Promise<string[]> {
    return ajax("/log/apps", "GET", {server});
}

export function logEventsAjax(request: EventQuery): Promise<EventsResponse> {
    return ajax("/log/events", "GET", request);
}
