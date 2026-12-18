import { setTimeout as delay } from "node:timers/promises";
import { type APIRequestContext, expect, test } from "@playwright/test";
export async function signUp(ctx: APIRequestContext, name: string) {
  const create = () =>
    ctx.post("/api/auth/sign-up/email", {
      headers: { origin: process.env.APP_URL || "http://localhost:3000" },
      data: {
        name,
        email: `${name}@example.test`,
        password: "Example-demo-123",
      },
    });
  let response = await create();
  if (response.status() === 429) {
    const seconds = Number(response.headers()["x-retry-after"] ?? 60);
    expect(seconds).toBeLessThanOrEqual(60);
    test.setTimeout(test.info().timeout + (seconds + 1) * 1000);
    await delay((seconds + 1) * 1000);
    response = await create();
  }
  expect(response.status()).toBe(200);
}
