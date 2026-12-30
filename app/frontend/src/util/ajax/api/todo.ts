import {ajax} from "ian-framework-fe";
import type {Lists} from "util/ajax/shared-type/todo";

export function todoCardsAjax(): Promise<Lists> {
    return ajax("/todo/cards", "GET");
}

export function todoReplaceCardsAjax(request: Lists): Promise<null> {
    return ajax("/todo/cards", "PUT", request);
}
