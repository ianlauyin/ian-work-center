import {moduleState, registerModule} from "ian-framework-fe";
import {describe, expect, it, vi} from "vitest";
import {TodoModule} from "module/todo";
import {todoPage} from "page/todo/context";

const fake = vi.hoisted(() => ({
    saved: null as unknown,
    failLoad: false,
    failSave: false,
    saves: [] as unknown[],
}));

vi.mock("ian-framework-fe", async importOriginal => ({
    ...(await importOriginal<typeof import("ian-framework-fe")>()),
    registerPage: (page: object): unknown => page.constructor,
}));

vi.mock("util/ajax/api/todo", () => ({
    todoCardsAjax: (): Promise<unknown> => (fake.failLoad ? Promise.reject(new Error("db down")) : Promise.resolve(fake.saved)),
    todoReplaceCardsAjax: (request: unknown): Promise<null> => {
        if (fake.failSave) {
            return Promise.reject(new Error("db down"));
        }
        fake.saves.push(request);
        return Promise.resolve(null);
    },
}));

const card = (title: string, detail = "", deadline = ""): {title: string; detail: string; deadline: string} => ({title, detail, deadline});
type TodoPage = (typeof todoPage)["action"] & {state: (typeof todoPage)["state"]};

registerModule("todo", new TodoModule());
const store = moduleState("todo");
const titles = (section: "pending" | "ongoing" | "reviewing"): string[] => store.lists[section].map(item => item.title);

function setup(saved: object = {}): TodoPage {
    fake.saved = {pending: [], ongoing: [], reviewing: [], ...saved};
    fake.failLoad = false;
    fake.failSave = false;
    fake.saves = [];
    return new (todoPage as unknown as new () => TodoPage)();
}

describe("todo page", () => {
    it("shows the error when the load fails", async () => {
        const todo = setup();
        fake.failLoad = true;
        await todo.load();
        expect(todo.state.loaded).toBe(false);
        expect(todo.state.error).toBe("Failed to load my TODOs: db down");
    });

    it("saves the full lists on add", async () => {
        const todo = setup({pending: [card("a")]});
        await todo.load();
        await todo.add("ongoing", {title: "  b  ", detail: " d ", deadline: "2026-12-01"});
        expect(fake.saves).toStrictEqual([{pending: [card("a")], ongoing: [card("b", "d", "2026-12-01")], reviewing: []}]);
    });

    it("does not add or change a TODO with an empty title", async () => {
        const todo = setup({pending: [card("a")]});
        await todo.load();
        await todo.add("pending", {title: "   ", detail: "x", deadline: ""});
        await todo.edit("pending", 0, {title: "", detail: "x", deadline: ""});
        expect(fake.saves).toStrictEqual([]);
        expect(titles("pending")).toStrictEqual(["a"]);
    });

    it("edits the title, the detail and the deadline, and clears the deadline", async () => {
        const todo = setup({pending: [card("a", "", "2026-12-01"), card("b")]});
        await todo.load();
        await todo.edit("pending", 0, {title: " c ", detail: " d ", deadline: ""});
        expect(store.lists.pending).toStrictEqual([card("c", "d", ""), card("b")]);
    });

    it("removes a TODO", async () => {
        const todo = setup({pending: [card("a"), card("b")]});
        await todo.load();
        await todo.remove("pending", 0);
        expect(titles("pending")).toStrictEqual(["b"]);
    });

    it("moves a TODO to a gap in the same column", async () => {
        const todo = setup({pending: [card("a"), card("b"), card("c")]});
        await todo.load();
        await todo.move("pending", 0, "pending", 3);
        expect(titles("pending")).toStrictEqual(["b", "c", "a"]);
        await todo.move("pending", 2, "pending", 0);
        expect(titles("pending")).toStrictEqual(["a", "b", "c"]);
        await todo.move("pending", 1, "pending", 1);
        await todo.move("pending", 1, "pending", 2);
        expect(fake.saves).toHaveLength(2);
    });

    it("moves a TODO to a gap in another column and keeps its detail and deadline", async () => {
        const todo = setup({pending: [card("a"), card("b", "d", "2026-12-01")], ongoing: [card("c")]});
        await todo.load();
        await todo.move("pending", 1, "ongoing", 0);
        expect(store.lists.ongoing).toStrictEqual([card("b", "d", "2026-12-01"), card("c")]);
        expect(titles("pending")).toStrictEqual(["a"]);
        await todo.move("ongoing", 0, "reviewing", 0);
        expect(titles("reviewing")).toStrictEqual(["b"]);
    });

    it("keeps the last saved lists when a save fails", async () => {
        const todo = setup({pending: [card("a")]});
        await todo.load();
        fake.failSave = true;
        await todo.add("pending", {title: "b", detail: "", deadline: ""});
        expect(titles("pending")).toStrictEqual(["a"]);
        expect(todo.state.error).toBe("Failed to save: db down");
    });
});
