import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { env, SELF } from "cloudflare:test";
import { ulid } from "ulid";
import { describe, expect, it } from "vitest";
import { createEnvConfig } from "../../../../config";
import { AccessToken, UserId } from "../../../../domain";
import { userLoginMaster, userMaster } from "../../../../infrastructure/db";
import * as schema from "../../../../infrastructure/db/schema";

const db = drizzle(env.DB, { schema });

/**
 * ユーザーを登録する（ユーザーは必ずログイン情報とともに登録される）
 */
async function insertUser(): Promise<string> {
    const now = new Date().toISOString();
    const userId = ulid();

    await db.insert(userMaster).values({ id: userId, name: `u-${userId}`, birthday: "19900101", createdAt: now, updatedAt: now });
    await db.insert(userLoginMaster).values({ id: ulid(), userId, loginId: `u-${userId}`, passwordHash: "hashed", salt: "salt", createdAt: now, updatedAt: now });

    return userId;
}

async function findThemeColor(userId: string): Promise<string | undefined> {
    const [row] = await db.select().from(userMaster).where(eq(userMaster.id, userId));
    return row?.themeColor;
}

async function request(userId: string, body: object) {
    const accessToken = await AccessToken.create(UserId.of(userId), createEnvConfig(env));

    return SELF.fetch("http://localhost/api/v1/user/theme-color", {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken.token}`,
        },
        body: JSON.stringify(body),
    });
}

describe("PATCH /api/v1/user/theme-color", () => {

    it("認証済みユーザー本人のみが更新され、他ユーザーには影響しないこと（IDOR対策）", async () => {
        const authenticatedUserId = await insertUser();
        const otherUserId = await insertUser();

        const res = await request(authenticatedUserId, { themeColor: "green" });

        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({ data: { themeColor: "green" } });
        expect(await findThemeColor(authenticatedUserId)).toBe("green");
        expect(await findThemeColor(otherUserId)).toBe("indigo");
    });

    it("選択できる色でない場合、422と項目名を返し、更新しないこと", async () => {
        const userId = await insertUser();

        const res = await request(userId, { themeColor: "red" });

        expect(res.status).toBe(422);
        expect(await res.json()).toMatchObject({ data: [{ field: "themeColor", message: "テーマカラーは選択肢から選んでください" }] });
        expect(await findThemeColor(userId)).toBe("indigo");
    });
});
