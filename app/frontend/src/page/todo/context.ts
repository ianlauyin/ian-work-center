import {todoCardsListRequest} from "api/services/todo/cards/list";
import {todoCardsReplaceRequest} from "api/services/todo/cards/replace";
import {PageController} from "ian-framework-frontend";
import {flush} from "solid-js";
import {reason} from "util/error";
import type {TodoLists} from "util/todo";
import type {Card, Section, TodoEdit, TodoPageStore} from "./type";

const emptyLists = (): TodoLists => ({pending: [], ongoing: [], reviewing: []});

const card = (title: string, detail: string, deadline: string): Card => ({
    title,
    detail: detail.trim(),
    deadline,
});

const initialState: TodoPageStore = {
    lists: emptyLists(),
    loaded: false,
    error: "",
    editing: null,
};

export class TodoPageContext extends PageController<TodoPageStore> {
    protected readonly logName = "todo";
    private readonly setStore = this.setState;

    constructor() {
        super(structuredClone(initialState));
    }

    async load(): Promise<void> {
        try {
            const data = await todoCardsListRequest();
            this.setStore(state => {
                state.lists = data;
            });
            this.setStore(state => {
                state.loaded = true;
            });
            this.setStore(state => {
                state.error = "";
            });
        } catch (error) {
            this.setStore(state => {
                state.error = `Failed to load my TODOs: ${reason(error)}`;
            });
        }
        flush();
    }

    async add(section: Section, fields: Card): Promise<void> {
        const trimmed = fields.title.trim();
        if (!trimmed) {
            return;
        }
        await this.save({
            ...this.state.lists,
            [section]: [...this.state.lists[section], card(trimmed, fields.detail, fields.deadline)],
        });
    }

    async edit(section: Section, index: number, fields: Card): Promise<void> {
        const trimmed = fields.title.trim();
        if (!trimmed) {
            return;
        }
        await this.save({
            ...this.state.lists,
            [section]: this.state.lists[section].with(index, card(trimmed, fields.detail, fields.deadline)),
        });
    }

    async remove(section: Section, index: number): Promise<void> {
        await this.save({...this.state.lists, [section]: this.state.lists[section].toSpliced(index, 1)});
    }

    async move(fromSection: Section, from: number, toSection: Section, gap: number): Promise<void> {
        if (fromSection === toSection) {
            if (gap === from || gap === from + 1) {
                return;
            }
            const items = this.state.lists[fromSection];
            const next = items.toSpliced(from, 1);
            next.splice(gap > from ? gap - 1 : gap, 0, items[from]);
            await this.save({...this.state.lists, [fromSection]: next});
            return;
        }
        const item = this.state.lists[fromSection][from];
        await this.save({
            ...this.state.lists,
            [fromSection]: this.state.lists[fromSection].toSpliced(from, 1),
            [toSection]: this.state.lists[toSection].toSpliced(gap, 0, item),
        });
    }

    setEditing(editing: TodoEdit | null): void {
        this.setStore(state => {
            state.editing = editing;
        });
        flush();
    }

    private async save(next: TodoLists): Promise<void> {
        try {
            await todoCardsReplaceRequest(next);
            this.setStore(state => {
                state.lists = next;
            });
            this.setStore(state => {
                state.error = "";
            });
        } catch (error) {
            this.setStore(state => {
                state.error = `Failed to save: ${reason(error)}`;
            });
        }
        flush();
    }
}
