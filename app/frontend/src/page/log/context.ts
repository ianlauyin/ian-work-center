import {moduleState, PageContext, registerPage} from "ian-framework-fe";
import {flush} from "solid-js";
import {reason} from "util/reason";
import type {LogPageStore, Stale} from "./type";

class LogPage extends PageContext<LogPageStore> {
    protected readonly name = "log";
    private request = 0;

    protected override initialState(): LogPageStore {
        return {
            server: "",
            app: "",
            page: 1,
            sort: "ts",
            desc: true,
            filters: [],
            error: "",
            loading: false,
        };
    }

    protected override onEnter(): Promise<void> {
        return this.load();
    }

    protected override onLeave(): void {
        this.request += 1;
        this.appModules.log.clear();
        this.setState(state => {
            Object.assign(state, this.initialState());
        });
    }

    load(): Promise<void> {
        return this.run(async stale => {
            await this.appModules.log.loadServers();
            if (stale()) {
                return;
            }
            const {servers} = moduleState("log");
            await this.loadApps(servers.includes(this.state.server) ? this.state.server : (servers[0] ?? ""), this.state.app, stale);
        });
    }

    openServer(server: string): Promise<void> {
        return this.run(stale => this.loadApps(server, "", stale));
    }

    openApp(app: string): Promise<void> {
        return this.run(() => this.loadEvents(app, 1));
    }

    openPage(page: number): Promise<void> {
        return this.run(() => this.loadEvents(this.state.app, page));
    }

    sortBy(field: string): Promise<void> {
        this.setState(state => {
            state.desc = state.sort === field && !state.desc;
            state.sort = field;
        });
        return this.openPage(1);
    }

    addFilter(field: string, value: string): Promise<void> {
        this.setState(state => {
            state.filters = [...state.filters.filter(filter => filter.field !== field), {field, value}];
        });
        return this.openPage(1);
    }

    removeFilter(index: number): Promise<void> {
        this.setState(state => {
            state.filters.splice(index, 1);
        });
        return this.openPage(1);
    }

    private async run(work: (stale: Stale) => Promise<void>): Promise<void> {
        this.request += 1;
        const id = this.request;
        const stale: Stale = () => id !== this.request;
        this.setState(state => {
            state.loading = true;
            state.error = "";
        });
        try {
            await work(stale);
        } catch (error) {
            if (!stale()) {
                this.setState(state => {
                    state.error = `Failed to load the logs: ${reason(error)}`;
                });
            }
        }
        if (!stale()) {
            this.setState(state => {
                state.loading = false;
            });
        }
        flush();
    }

    private async loadApps(server: string, app: string, stale: Stale): Promise<void> {
        if (server !== this.state.server) {
            this.appModules.log.clearApps();
            this.setState(state => {
                state.server = server;
                state.app = "";
            });
            flush();
        }
        if (!server) {
            return;
        }
        await this.appModules.log.loadApps(server);
        if (stale()) {
            return;
        }
        const {apps} = moduleState("log");
        const open = apps.includes(app) ? app : (apps[0] ?? "");
        await this.loadEvents(open, open === this.state.app ? this.state.page : 1);
    }

    private async loadEvents(app: string, page: number): Promise<void> {
        if (app !== this.state.app) {
            this.appModules.log.clearEvents();
        }
        this.setState(state => {
            state.app = app;
            state.page = page;
        });
        flush();
        if (!app) {
            return;
        }
        const {server, sort, desc, filters} = this.state;
        await this.appModules.log.loadEvents({server, app, page, sort, desc, filters: JSON.stringify(filters)});
    }
}

export const logPage = registerPage(new LogPage());
