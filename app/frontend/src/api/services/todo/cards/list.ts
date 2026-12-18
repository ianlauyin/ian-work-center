import {requestApiJson} from "ian-framework-frontend";

export interface TodoCardsListCard {
    title: string;
    detail: string;
    deadline: string;
}

export interface TodoCardsListResponse {
    pending: TodoCardsListCard[];
    ongoing: TodoCardsListCard[];
    reviewing: TodoCardsListCard[];
}

export function todoCardsListRequest(): Promise<TodoCardsListResponse> {
    return requestApiJson("/todo/cards", "GET");
}
