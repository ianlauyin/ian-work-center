import {render} from "@solidjs/web";
import {type RouteGroup, RouteGroupRouter} from "ian-framework-frontend";
import {App} from "./App";
import {LogPage} from "./page/log";
import {ReportPage} from "./page/report";
import {TodoPage} from "./page/todo";
import "./index.css";

const routeGroups: RouteGroup<"open">[] = [
    {
        key: "open",
        routes: [
            {
                path: "/",
                component: App,
                children: [
                    {path: "/todo", component: TodoPage},
                    {path: "/reports", component: ReportPage},
                    {path: "/logs", component: LogPage},
                ],
            },
        ],
    },
];

const root = document.getElementById("root");

export const dispose = root ? render(() => <RouteGroupRouter activeKeys={["open"]} routeGroups={routeGroups} fallbackPath="/todo" loadingOverlay={<div class="boot" />} />, root) : undefined;
