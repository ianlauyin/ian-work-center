import {registerModule} from "ian-framework-fe";
import {LogModule} from "./log";
import {ReportModule} from "./report";
import {TodoModule} from "./todo";

declare module "ian-framework-fe" {
    interface ModuleMap {
        log: LogModule;
        report: ReportModule;
        todo: TodoModule;
    }
}

registerModule("log", new LogModule());
registerModule("report", new ReportModule());
registerModule("todo", new TodoModule());
