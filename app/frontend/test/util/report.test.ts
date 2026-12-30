import {describe, expect, it} from "vitest";
import {reportCopyPath, reportItems, reportPath} from "util/report";

describe(reportPath, () => {
    it("keeps the folders and encodes each part", () => {
        expect(reportPath("code changes/login/index.html")).toBe("/report-file/ian-work-center/code%20changes/login/index.html");
    });
});

describe(reportCopyPath, () => {
    it("starts with the repo and its report folder", () => {
        expect(reportCopyPath("refactor/a.html")).toBe("/ian-work-center/report/refactor/a.html");
    });
});

describe(reportItems, () => {
    it("lists only the files of one folder of ian-work-center", () => {
        const items = reportItems(
            [
                {name: "ian-framework", files: [{path: "refactor/one.html", title: "One", updated: 1}]},
                {
                    name: "ian-work-center",
                    files: [
                        {path: "debug-analysis/two.html", title: "Two", updated: 2},
                        {path: "refactor/20260104/0900-three.html", title: "Three", updated: 3},
                    ],
                },
            ],
            "refactor"
        );
        expect(items).toStrictEqual([
            {
                path: "refactor/20260104/0900-three.html",
                name: "20260104/0900-three.html",
                url: "/report-file/ian-work-center/refactor/20260104/0900-three.html",
                title: "Three",
                updated: 3,
            },
        ]);
    });
});
