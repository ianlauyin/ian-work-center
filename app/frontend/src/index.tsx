import {render} from "@solidjs/web";
import {KeyedRouter, type KeyedRoutes} from "ian-framework-fe";
import {LogPage} from "page/log/Main";
import {ReportPage} from "page/report/Main";
import {TodoPage} from "page/todo/Main";
import {App} from "./App";
import "./module";
import "./index.css";

const KEYED: KeyedRoutes<"open">[] = [
    {
        key: "open",
        routes: [
            {
                path: "/",
                component: App,
                children: [
                    {path: "/todo", component: TodoPage},
                    {path: "/reports/:folder", component: ReportPage},
                    {path: "/logs", component: LogPage},
                ],
            },
        ],
    },
];

const ROOT = document.getElementById("root");

export const DISPOSE = ROOT ? render(() => <KeyedRouter activeKeys={["open"]} keyed={KEYED} fallbackPath="/todo" loadingOverlay={<div class="boot" />} />, ROOT) : undefined;
