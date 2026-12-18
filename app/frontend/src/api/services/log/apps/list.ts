import {requestApiJson} from "ian-framework-frontend";

export interface LogAppsListRequest {
    server: string;
}

export function logAppsListRequest(request: LogAppsListRequest): Promise<string[]> {
    return requestApiJson("/log/apps", "GET", request);
}
