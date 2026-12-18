import {requestApiJson} from "ian-framework-frontend";
import type {TodoCardsListResponse} from "./list";

export type TodoCardsReplaceRequest = TodoCardsListResponse;

export function todoCardsReplaceRequest(request: TodoCardsReplaceRequest): Promise<null> {
    return requestApiJson("/todo/cards", "PUT", request);
}
