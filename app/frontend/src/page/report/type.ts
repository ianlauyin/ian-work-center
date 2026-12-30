import type {ReportFolder} from "util/report";

export interface ReportPageStore {
    folder: ReportFolder;
    message: string;
    failed: boolean;
    selected: string;
    copied: boolean;
}
