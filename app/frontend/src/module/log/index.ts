import {Module} from "ian-framework-fe";
import {logAppsAjax, logEventsAjax, logServersAjax} from "util/ajax/api/log";
import type {EventQuery} from "util/ajax/shared-type/log";
import type {LogStore} from "./type";

export class LogModule extends Module<LogStore, "log"> {
    private request = 0;

    protected initialStore(): LogStore {
        return {servers: [], apps: [], events: [], total: 0};
    }

    loadServers(): Promise<void> {
        return this.latest(logServersAjax(), (state, servers) => {
            state.servers = servers;
        });
    }

    loadApps(server: string): Promise<void> {
        return this.latest(logAppsAjax(server), (state, apps) => {
            state.apps = apps;
        });
    }

    loadEvents(query: EventQuery): Promise<void> {
        return this.latest(logEventsAjax(query), (state, result) => {
            state.events = result.events;
            state.total = result.total;
        });
    }

    clearApps(): void {
        this.setState(state => {
            state.apps = [];
            state.events = [];
            state.total = 0;
        });
    }

    clearEvents(): void {
        this.setState(state => {
            state.events = [];
            state.total = 0;
        });
    }

    clear(): void {
        this.request += 1;
        this.setState(state => {
            Object.assign(state, this.initialStore());
        });
    }

    private async latest<T>(work: Promise<T>, write: (state: LogStore, value: T) => void): Promise<void> {
        this.request += 1;
        const id = this.request;
        const value = await work;
        if (id === this.request) {
            this.setState(state => write(state, value));
        }
    }
}
