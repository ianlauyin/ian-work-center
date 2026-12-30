import {moduleState, PageContext, registerPage} from "ian-framework-fe";
import {flush} from "solid-js";
import {reason} from "util/reason";
import type {Card, Lists} from "util/ajax/shared-type/todo";
import type {Section, TodoEdit, TodoPageStore} from "./type";

class TodoPage extends PageContext<TodoPageStore> {
    protected readonly name = "todo";

    protected override initialState(): TodoPageStore {
        return {
            loaded: false,
            error: "",
            editing: null,
        };
    }

    protected override onEnter(): Promise<void> {
        return this.load();
    }

    protected override onLeave(): void {
        this.setState(state => {
            Object.assign(state, this.initialState());
        });
    }

    async load(): Promise<void> {
        try {
            await this.appModules.todo.load();
            this.setState(state => {
                state.loaded = true;
                state.error = "";
            });
        } catch (error) {
            this.setState(state => {
                state.error = `Failed to load my TODOs: ${reason(error)}`;
            });
        }
        flush();
    }

    async add(section: Section, fields: Card): Promise<void> {
        const title = fields.title.trim();
        if (!title) {
            return;
        }
        const {lists} = moduleState("todo");
        await this.save({...lists, [section]: [...lists[section], {...fields, title, detail: fields.detail.trim()}]});
    }

    async edit(section: Section, index: number, fields: Card): Promise<void> {
        const title = fields.title.trim();
        if (!title) {
            return;
        }
        const {lists} = moduleState("todo");
        await this.save({...lists, [section]: lists[section].with(index, {...fields, title, detail: fields.detail.trim()})});
    }

    async remove(section: Section, index: number): Promise<void> {
        const {lists} = moduleState("todo");
        await this.save({...lists, [section]: lists[section].toSpliced(index, 1)});
    }

    async move(fromSection: Section, from: number, toSection: Section, gap: number): Promise<void> {
        const {lists} = moduleState("todo");
        if (fromSection === toSection) {
            if (gap === from || gap === from + 1) {
                return;
            }
            const items = lists[fromSection];
            const next = items.toSpliced(from, 1);
            next.splice(gap > from ? gap - 1 : gap, 0, items[from]);
            await this.save({...lists, [fromSection]: next});
            return;
        }
        const item = lists[fromSection][from];
        await this.save({
            ...lists,
            [fromSection]: lists[fromSection].toSpliced(from, 1),
            [toSection]: lists[toSection].toSpliced(gap, 0, item),
        });
    }

    setEditing(editing: TodoEdit | null): void {
        this.setState(state => {
            state.editing = editing;
        });
        flush();
    }

    private async save(next: Lists): Promise<void> {
        try {
            await this.appModules.todo.replace(next);
            this.setState(state => {
                state.error = "";
            });
        } catch (error) {
            this.setState(state => {
                state.error = `Failed to save: ${reason(error)}`;
            });
        }
        flush();
    }
}

export const todoPage = registerPage(new TodoPage());
