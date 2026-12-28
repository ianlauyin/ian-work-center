import {moduleState, registerModule} from "ian-framework-fe";
import {describe, expect, it, vi} from "vitest";
import {LogModule} from "module/log";
import {logPage} from "page/log/context";

const fake = vi.hoisted(() => ({
    fail: false,
    requests: [] as unknown[],
    opened: [] as unknown[],
    total: 0,
    events: [] as unknown[],
}));

vi.mock("ian-framework-fe", async importOriginal => ({
    ...(await importOriginal<typeof import("ian-framework-fe")>()),
    registerPage: (page: object): unknown => page.constructor,
}));

vi.mock("util/ajax/api/log", () => ({
    logServersAjax: (): Promise<string[]> => Promise.resolve(["s1", "s2"]),
    logAppsAjax: (server: string): Promise<string[]> => (fake.fail ? Promise.reject(new Error("db down")) : Promise.resolve([`${server}-a`, `${server}-b`])),
    logEventsAjax: (request: {server: string; app: string}): Promise<unknown> => {
        fake.requests.push(request);
        fake.opened.push({server: request.server, app: request.app});
        return Promise.resolve({total: fake.total, events: fake.events});
    },
}));

const event = (id: number): {id: string} => ({id: String(id)});

type LogPage = (typeof logPage)["action"] & {state: (typeof logPage)["state"]};

registerModule("log", new LogModule());
const log = moduleState("log");

function setup(events: unknown[] = []): LogPage {
    fake.fail = false;
    fake.requests = [];
    fake.opened = [];
    fake.total = events.length;
    fake.events = events;
    return new (logPage as unknown as new () => LogPage)();
}

describe("log page", () => {
    it("opens the first server and its first app", async () => {
        const page = setup([event(2), event(1)]);
        await page.load();
        expect(log.servers).toStrictEqual(["s1", "s2"]);
        expect(log.apps).toStrictEqual(["s1-a", "s1-b"]);
        expect([page.state.server, page.state.app]).toStrictEqual(["s1", "s1-a"]);
        expect(log.events).toHaveLength(2);
        expect(log.total).toBe(2);
        expect(fake.requests).toStrictEqual([{server: "s1", app: "s1-a", page: 1, sort: "ts", desc: true, filters: "[]"}]);
    });

    it("opens the first app of another server", async () => {
        const page = setup();
        await page.load();
        await page.openApp("s1-b");
        await page.openServer("s2");
        expect(fake.opened).toStrictEqual([
            {server: "s1", app: "s1-a"},
            {server: "s1", app: "s1-b"},
            {server: "s2", app: "s2-a"},
        ]);
    });

    it("keeps the open app and the open page on a sync", async () => {
        const page = setup();
        await page.load();
        await page.openApp("s1-b");
        await page.openPage(3);
        await page.load();
        expect(fake.requests.at(-1)).toMatchObject({server: "s1", app: "s1-b", page: 3});
    });

    it("opens page 1 on a new sort or a new filter", async () => {
        const page = setup();
        await page.load();
        await page.openPage(2);
        await page.sortBy("level");
        expect(fake.requests.at(-1)).toMatchObject({page: 1, sort: "level", desc: false});
        await page.sortBy("level");
        expect(fake.requests.at(-1)).toMatchObject({sort: "level", desc: true});
        await page.openPage(2);
        await page.addFilter("level", "warn");
        await page.addFilter("level", "error");
        await page.addFilter("context.ip", "1.1");
        expect(fake.requests.at(-1)).toMatchObject({page: 1, filters: '[{"field":"level","value":"error"},{"field":"context.ip","value":"1.1"}]'});
        await page.removeFilter(0);
        expect(fake.requests.at(-1)).toMatchObject({filters: '[{"field":"context.ip","value":"1.1"}]'});
    });

    it("shows the error when a load fails", async () => {
        const page = setup();
        fake.fail = true;
        await page.load();
        expect(page.state.error).toBe("Failed to load the logs: db down");
        expect(page.state.loading).toBe(false);
    });
});
