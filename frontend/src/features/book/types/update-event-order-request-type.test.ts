import { describe, expect, test } from "vitest";
import { toUpdateEventOrderRequestBody } from "./update-event-order-request-type";

describe("toUpdateEventOrderRequestBody", () => {

    test("上から順に 1 から始まる時系列順を付けること", () => {
        expect(toUpdateEventOrderRequestBody(["event-3", "event-1", "event-2"])).toEqual({
            events: [
                { id: "event-3", sortOrder: 1 },
                { id: "event-1", sortOrder: 2 },
                { id: "event-2", sortOrder: 3 },
            ],
        });
    });

    test("出来事がない場合は空の配列を送ること", () => {
        expect(toUpdateEventOrderRequestBody([])).toEqual({ events: [] });
    });
});
