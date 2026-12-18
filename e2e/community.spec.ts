import { type APIRequestContext, expect, test } from "@playwright/test";
import sharp from "sharp";
import type { Command } from "../src/lib/community";
import type { State } from "../src/types/community";

const origin = process.env.APP_URL || "http://localhost:3000";
const headers = { origin };
async function action(ctx: APIRequestContext, data: Command, status = 200) {
  const r = await ctx.post("/api/community", { headers, data });
  expect(r.status(), data.op).toBe(status);
}
async function read(ctx: APIRequestContext): Promise<State> {
  return (await ctx.get("/api/community")).json();
}
test("two members, privacy and deletion", async ({ page, browser }) => {
  const other = await browser.newContext({ baseURL: origin });
  const a = page.request,
    b = other.request;
  expect((await a.get("/api/community")).status()).toBe(401);
  const random = crypto.randomUUID().slice(0, 8);
  for (const [i, ctx] of [a, b].entries()) {
    const name = `Test${random}${i}`;
    const r = await ctx.post("/api/auth/sign-up/email", {
      headers,
      data: {
        email: `${name}@example.test`,
        name,
        password: "Example-demo-123",
      },
    });
    expect(r.status()).toBe(200);
  }
  try {
    await page.goto("/onboarding");
    await page.getByText("I have hepatitis", { exact: true }).click();
    for (let i = 0; i < 6; i++)
      await page.getByRole("button", { name: "Next" }).click();
    await page.getByText("Finish").click();
    await expect(page.getByRole("heading", { name: "Feed" })).toBeVisible();
    await page.getByRole("textbox").first().fill(`Hello ${random}`);
    await page.getByRole("button", { name: "Post", exact: true }).click();
    await expect(page.getByText(`Hello ${random}`)).toBeVisible();
    const profile = {
      role: "I have hepatitis",
      type: "B",
      stage: "Cured",
      matching: true,
      interests: [random],
      visible: ["interests"] as ["interests"],
    };
    for (const ctx of [a, b]) await action(ctx, { op: "profile", profile });
    const me = (await read(a)).me.id;
    expect(
      (await read(b)).people.find((p) => p.id === me)?.data.type,
    ).toBeUndefined();
    await action(a, { op: "win", body: `win${random}` });
    await action(a, {
      op: "letter",
      body: `letter${random}`,
      anon: true,
      flag: true,
    });
    const win = (await read(a)).items.find(
      (i) => i.body === `win${random}`,
    )?.id;
    expect((await read(b)).items.some((i) => i.id === win)).toBe(false);
    expect(
      (await read(b)).items.find((i) => i.body === `letter${random}`)?.uid,
    ).toBeNull();
    await action(b, { op: "share", id: win, flag: true }, 400);
    await action(a, { op: "share", id: win, flag: true });
    await action(b, { op: "comment", id: win, body: `reply${random}` });
    await action(a, { op: "share", id: win, flag: false });
    expect(
      (await read(b)).items.some((i) => i.root === win || i.id === win),
    ).toBe(false);
    const upload = await a.post("/api/s3/presigned-url", {
      headers: { ...headers, "content-type": "image/png" },
      data: await sharp({
        create: { width: 30, height: 30, channels: 3, background: "red" },
      })
        .png()
        .withMetadata()
        .toBuffer(),
    });
    expect(upload.status()).toBe(200);
    const { name: key } = await upload.json();
    await action(a, { op: "post", key, body: `photo${random}` });
    const url = `/api/s3/presigned-url?key=${key}`;
    const file = await b.get(url);
    expect(file.status()).toBe(200);
    expect((await sharp(await file.body()).metadata()).exif).toBeUndefined();
    await action(b, { op: "request", id: me });
    const room = (await read(a)).rooms[0].id;
    await action(b, { op: "dm", id: room, body: "early" }, 400);
    await action(a, { op: "accept", id: room });
    await action(b, { op: "dm", id: room, body: "hello" });
    await action(b, { op: "friend", id: room });
    await action(a, { op: "friend", id: room });
    expect((await read(b)).rooms[0].friends).toBe(true);
    await action(b, { op: "block", id: me });
    expect((await read(a)).rooms.length).toBe(0);
    expect((await b.get(url)).status()).toBe(404);
    await action(a, { op: "dm", id: room, body: "late" }, 400);
    await action(a, { op: "erase" });
    expect((await a.get("/api/community")).status()).toBe(401);
  } finally {
    for (const ctx of [a, b])
      await ctx.post("/api/community", { headers, data: { op: "erase" } });
    await other.close();
  }
});
test("Arabic mobile signup, space chat and account export", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByText("العربية", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByText("انضم إلى المجتمع").click();
  const name = `Demo${crypto.randomUUID().slice(0, 7)}`;
  await page.locator("input[name=name]").fill(name);
  await page.locator("input[name=email]").fill(`${name}@example.test`);
  await page.locator("input[name=password]").fill("Lantern-form-test");
  await page.getByRole("button", { name: "انضم إلى المجتمع" }).click();
  await page.waitForURL("**/onboarding");
  try {
    await page.getByText("هنا لأتعلّم").click();
    await page.getByText("التالي").click();
    await page.getByText("الموسيقى").click();
    await page.getByText("التالي").click();
    await page.getByText("التالي").click();
    await page.getByText("إنهاء").click();
    await expect(page.locator(".column")).toBeVisible();
    expect((await read(page.request)).spaces).toContain("music");
    await page.goto("/spaces/music");
    await page.getByText("الدردشة", { exact: true }).click();
    await page.locator("textarea").fill(`مرحبا ${name}`);
    await page.getByRole("button", { name: "إرسال" }).click();
    await expect(page.getByText(`مرحبا ${name}`)).toBeVisible();
    const data = await (
      await page.request.get("/api/community?export=1")
    ).json();
    expect(data.name).toBe(name);
    expect(data.space_messages.length).toBe(1);
  } finally {
    await action(page.request, { op: "erase" });
  }
});
