import { SELF } from "cloudflare:test";
import { ulid } from "ulid";
import { describe, expect, it } from "vitest";

describe("POST /api/v1/user", () => {

    it("登録に成功した場合、201を返し、応答をキャッシュさせないこと", async () => {
        const res = await SELF.fetch("http://localhost/api/v1/user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: `u-${ulid()}`,
                birthday: "19900101",
                password: "CorrectHorse1!",
                confirmPassword: "CorrectHorse1!",
            }),
        });

        expect(res.status).toBe(201);
        expect(res.headers.get("Cache-Control")).toBe("no-store");
    });
});
