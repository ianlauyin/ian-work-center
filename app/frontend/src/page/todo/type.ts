export type Section = "pending" | "ongoing" | "reviewing";

export interface TodoEdit {
    section: Section;
    index: number;
}

export interface TodoPageStore {
    loaded: boolean;
    error: string;
    editing: TodoEdit | null;
}
