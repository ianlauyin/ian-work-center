import {ajax} from "ian-framework-fe";
import type {Repo} from "util/ajax/shared-type/report";

export function reportReposAjax(): Promise<Repo[]> {
    return ajax("/report/repos", "GET");
}
