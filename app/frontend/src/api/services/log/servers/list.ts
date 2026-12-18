import {requestApiJson} from "ian-framework-frontend";

export function logServersListRequest(): Promise<string[]> {
    return requestApiJson("/log/servers", "GET");
}
