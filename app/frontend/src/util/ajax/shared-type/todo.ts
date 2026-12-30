export interface Card {
    title: string;
    detail: string;
    deadline: string;
}

export interface Lists {
    pending: Card[];
    ongoing: Card[];
    reviewing: Card[];
}
