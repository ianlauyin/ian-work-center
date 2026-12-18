import {AppVersionWatcher} from "ian-framework-frontend";
import type {AppContextValue} from "./types";

export const createApp = (): AppContextValue => {
    const start = (): void => {
        AppVersionWatcher.init({
            onVersionMismatch: () => {
                AppVersionWatcher.reload();
            },
        });
    };
    return {start};
};
