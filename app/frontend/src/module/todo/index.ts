import {Module} from "ian-framework-fe";
import {todoCardsAjax, todoReplaceCardsAjax} from "util/ajax/api/todo";
import type {Lists} from "util/ajax/shared-type/todo";
import type {TodoStore} from "./type";

export class TodoModule extends Module<TodoStore, "todo"> {
    protected initialStore(): TodoStore {
        return {lists: {pending: [], ongoing: [], reviewing: []}};
    }

    async load(): Promise<void> {
        const lists = await todoCardsAjax();
        this.setState(state => {
            state.lists = lists;
        });
    }

    async replace(lists: Lists): Promise<void> {
        await todoReplaceCardsAjax(lists);
        this.setState(state => {
            state.lists = lists;
        });
    }
}
