import { type APIRequestContext, expect, test } from "@playwright/test";
import sharp from "sharp";
import { endpoints } from "../src/lib/actions/community";
import type { Command } from "../src/lib/commands";
import type { Account, Directory, Entry, Room } from "../src/types/community";
import { signUp } from "./signup";

const origin = process.env.APP_URL || "http://localhost:3000";
const headers = { origin };
async function action(ctx: APIRequestContext, data: Command, status = 200) {
  const r = await ctx.post(endpoints[data.op], { headers, data });
  expect(r.status(), data.op).toBe(status);
}
async function read<T = Account>(
  ctx: APIRequestContext,
  path = "/api/account",
): Promise<T> {
  const result = await ctx.get(path);
  expect(result.status(), path).toBe(200);
  return result.json();
}
const entries = (ctx: APIRequestContext, scope: string, target = "") =>
  read<Entry[]>(ctx, `/api/entries?scope=${scope}&target=${target}`);
const rooms = (ctx: APIRequestContext) =>
  read<Room[]>(ctx, "/api/conversations");
test("two members, privacy and deletion", async ({ page, browser }) => {
  const other = await browser.newContext({ baseURL: origin });
  const a = page.request,
    b = other.request;
  expect((await a.get("/api/account")).status()).toBe(401);
  const random = crypto.randomUUID().slice(0, 8);
  for (const [i, ctx] of [a, b].entries()) {
    const name = `Test${random}${i}`;
    await signUp(ctx, name);
  }
  try {
    await page.goto("/onboarding");
    await page.getByText("I have hepatitis", { exact: true }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: "B", exact: true }).click();
    await page.getByRole("button", { name: "Acute", exact: true }).click();
    for (let i = 0; i < 5; i++)
      await page.getByRole("button", { name: "Next" }).click();
    await page.getByText("Finish").click();
    expect((await read(a)).profile).toMatchObject({
      type: "B",
      course: "Acute",
      visible: [],
    });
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
      (await read<Directory>(b, "/api/directory")).people.find(
        (p) => p.id === me,
      )?.data.type,
    ).toBeUndefined();
    await action(a, { op: "win", body: `win${random}` });
    await action(a, {
      op: "letter",
      body: `letter${random}`,
      anon: true,
      shared: true,
    });
    const win = (await entries(a, "wins")).find(
      (i) => i.body === `win${random}`,
    )?.id;
    if (!win) throw Error("Missing private win");
    expect((await entries(b, "feed")).some((i) => i.id === win)).toBe(false);
    expect(
      (await entries(b, "sharedLetters")).find(
        (i) => i.body === `letter${random}`,
      )?.uid,
    ).toBeNull();
    await action(b, { op: "share", id: win, shared: true }, 400);
    await action(a, { op: "share", id: win, shared: true });
    await action(b, { op: "comment", id: win, body: `reply${random}` });
    expect(await entries(b, "comments", win)).toHaveLength(1);
    await action(a, { op: "share", id: win, shared: false });
    expect(await entries(b, "comments", win)).toHaveLength(0);
    expect((await b.get("/api/reports")).status()).toBe(403);
    expect(
      (
        await b.post("/api/account", {
          headers,
          data: { op: "post", body: "wrong endpoint" },
        })
      ).status(),
    ).toBe(400);
    expect(await read(b)).not.toHaveProperty("items");
    expect(
      (await entries(b, "feed")).some((i) => i.root === win || i.id === win),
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
    const room = (await rooms(a))[0].id;
    await action(b, { op: "dm", id: room, body: "early" }, 400);
    await action(a, { op: "accept", id: room });
    await action(b, { op: "dm", id: room, body: "hello" });
    await page.goto(`/messages?room=${room}`);
    await expect(page.locator(".message p")).toHaveText("hello");
    const editor = page.locator(".dm textarea");
    await editor.fill("one");
    await editor.press("Shift+Enter");
    await editor.pressSequentially("two");
    await editor.press("Enter");
    await expect(editor).toHaveValue("");
    expect((await entries(b, "dm", room))[0]).toMatchObject({
      body: "one\ntwo",
      root: room,
      space: null,
    });
    await action(b, { op: "friend", id: room });
    await action(a, { op: "friend", id: room });
    expect((await rooms(b))[0].friends).toBe(true);
    await action(b, { op: "block", id: me });
    expect((await rooms(a)).length).toBe(0);
    expect(await entries(a, "dm", room)).toHaveLength(0);
    expect((await b.get(url)).status()).toBe(404);
    await action(a, { op: "dm", id: room, body: "late" }, 400);
    await action(a, { op: "erase" });
    expect((await a.get("/api/account")).status()).toBe(401);
  } finally {
    for (const ctx of [a, b])
      await ctx.post("/api/account", { headers, data: { op: "erase" } });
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
    const data = await (await page.request.get("/api/account/export")).json();
    expect(data.name).toBe(name);
    expect(data.space_messages.length).toBe(1);
  } finally {
    await action(page.request, { op: "erase" });
  }
});

test("profile requests, discussion links, notification privacy and controls", async ({
  page,
  browser,
}) => {
  const other = await browser.newContext({ baseURL: origin });
  const a = page.request,
    b = other.request;
  const name = `Ux${crypto.randomUUID().slice(0, 8)}`;
  try {
    for (const [i, ctx] of [a, b].entries()) {
      const username = name + i;
      await signUp(ctx, username);
      await action(ctx, { op: "profile", profile: {} });
    }
    const id = (await read(b)).me.id;
    const request = { op: "request", id, fromProfile: true } as const;
    await action(a, request, 400);
    const recipient = await other.newPage();
    await recipient.goto("/settings");
    const toggle = recipient.getByRole("switch", { name: /Allow message/ });
    await expect(toggle).not.toBeChecked();
    await toggle.click();
    await recipient.getByRole("button", { name: "Save", exact: true }).click();
    await expect
      .poll(async () => (await read(b)).profile?.messageRequests)
      .toBe(true);
    await page.goto(`/user/${name}1`);
    await page.getByRole("button", { name: "Request a chat" }).click();
    await expect(page.getByText("Pending")).toBeVisible();
    const room = (await rooms(b))[0].id;
    await action(a, { op: "dm", id: room, body: "early" }, 400);
    await action(b, { op: "accept", id: room });
    await action(a, { op: "dm", id: room, body: "hello" });
    await page.setViewportSize({ width: 375, height: 812 });
    const documentStart = await page.evaluate(() => performance.timeOrigin);
    await page.locator(".bottom button").click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await page.locator(".bottom button").click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "Small wins" })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("main.column")).toHaveCSS(
      "animation-name",
      "page-rise",
    );
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(
      documentStart,
    );
    await page.locator(".date-picker").click();
    await page.getByRole("button", { name: "Today", exact: true }).click();
    await expect(page.locator(".date-picker strong")).toBeVisible();
    await page.getByRole("checkbox").click();
    await expect(page.getByRole("checkbox")).toBeChecked();
    await page.goto("/feed");
    await page.getByRole("combobox").click();
    await page.getByRole("option", { name: "Music", exact: true }).click();
    const buffer = await sharp({
      create: { width: 80, height: 50, channels: 3, background: "red" },
    })
      .png()
      .toBuffer();
    await page
      .locator(".post input[type=file]")
      .setInputFiles({ name: "example.png", mimeType: "image/png", buffer });
    await expect(page.locator(".attachment-preview")).toBeVisible();
    await page.getByRole("button", { name: "Remove attachment" }).click();
    await expect(page.locator(".attachment-preview")).toHaveCount(0);
    await action(a, { op: "post", body: name });
    const post = (await entries(a, "feed")).find((i) => i.body === name);
    if (!post) throw Error("Missing post");
    await action(b, { op: "comment", id: post.id, body: `Comment ${name}` });
    const [comment] = await entries(a, "comments", post.id);
    await action(a, {
      op: "comment",
      id: post.id,
      parent: comment.id,
      body: `Reply ${name}`,
    });
    await page.reload();
    const card = page.locator("article").filter({ hasText: name });
    await card.getByRole("link", { name: "Comments 2" }).click();
    await expect(page).toHaveURL(`${origin}/posts/${post.id}`);
    await expect(page.getByText(`Reply ${name}`)).toBeVisible();
    const draft = page.locator("form.comment textarea");
    await draft.fill("Keep this draft");
    await page
      .locator("article.comment")
      .first()
      .getByRole("button", { name: "Reply", exact: true })
      .click();
    await expect(draft).toHaveValue("Keep this draft");
    await page.getByRole("button", { name: /@.*Cancel/ }).click();
    await expect(draft).toHaveValue("Keep this draft");
    await page.goBack();
    await expect(card).toBeInViewport();
    await page.goto("/notifications");
    const notice = page
      .locator(".notice")
      .filter({ hasText: `Comment ${name}` });
    await expect(notice).toContainText(`${name}1`);
    await notice.click();
    await expect(page.locator("article[data-highlight]")).toContainText(
      `Comment ${name}`,
    );
    await page
      .locator("article[data-highlight]")
      .getByRole("button", { name: "Report" })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await action(a, { op: "win", shared: true, body: name });
    const [win] = await entries(a, "wins");
    await action(b, { op: "comment", id: win.id, body: `Win ${name}` });
    await page.goto("/notifications");
    await page
      .locator(".notice")
      .filter({ hasText: `Win ${name}` })
      .click();
    await page.waitForURL(`**/wins/${win.id}#*`);
    await expect(page.locator("article[data-highlight]")).toContainText(
      `Win ${name}`,
    );
    await action(a, { op: "share", id: win.id, shared: false });
    expect(await entries(b, "sharedWin", win.id)).toHaveLength(0);
    expect((await read(a)).notifications.some((n) => n.thread === win.id)).toBe(
      false,
    );
    await action(a, { op: "block", id });
    expect((await read(a)).notifications).toHaveLength(0);
    await action(a, request, 400);
    expect(await entries(b, "post", post.id)).toHaveLength(0);
  } finally {
    for (const ctx of [a, b])
      await ctx.post("/api/account", { headers, data: { op: "erase" } });
    await other.close();
  }
});

test("Arabic mobile GIF previews, selection and private loading", async ({
  page,
}) => {
  const ctx = page.request;
  const name = `Gif${crypto.randomUUID().slice(0, 8)}`;
  const gif = {
    url: "https://media.klipy.com/sample.gif",
    width: 60,
    height: 40,
  };
  const buffer = await sharp({
    create: { width: 60, height: 40, channels: 3, background: "purple" },
  })
    .gif()
    .toBuffer();
  await signUp(ctx, name);
  try {
    await action(ctx, { op: "profile", profile: {} });
    await page
      .context()
      .addCookies([{ name: "lang", value: "ar", url: origin }]);
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.setViewportSize({ width: 375, height: 812 });
    let enabled = false,
      searches = 0;
    await page.route("**/api/account", async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        json: { ...(await response.json()), klipy: enabled },
      });
    });
    await page.route("**/api/gifs?*", (route) => {
      searches++;
      return route.fulfill({
        json: { data: [{ id: "1", title: "Purple", file: { hd: { gif } } }] },
      });
    });
    await page.route(gif.url, (route) =>
      route.fulfill({ contentType: "image/gif", body: buffer }),
    );
    await page.goto("/feed");
    await expect(page.locator(".post textarea")).toBeVisible();
    await expect(page.locator(".gif-toggle")).toHaveCount(0);
    enabled = true;
    await page.reload();
    await expect(page.locator(".gif-toggle")).toBeVisible();
    expect(searches).toBe(0);
    for (const op of ["post", "comment"]) {
      const form = page.locator(`form.${op}`);
      await form.locator(".gif-toggle").click();
      const panel = page.getByRole("dialog");
      await expect(panel).toBeInViewport();
      await expect(form.locator(".gif-grid")).toHaveCount(0);
      await expect(panel.getByRole("searchbox")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(panel).toHaveCount(0);
      await form.locator(".gif-toggle").click();
      await panel.getByAltText("Purple").click();
      await expect(panel).toHaveCount(0);
      await expect(form.locator(".attachment-preview")).toBeVisible();
      await form.locator("textarea").fill(name);
      await form.locator("[type=submit]").click();
      await expect(form.locator(".attachment-preview")).toHaveCount(0);
      if (op === "post")
        await page
          .locator("article")
          .filter({ hasText: name })
          .getByRole("link", { name: /تعليقات/ })
          .click();
    }
    await expect(page.getByText("تحميل صورة من Klipy")).toHaveCount(2);
    await expect(page.locator("article img.media")).toHaveCount(0);
    await page.getByText("تحميل صورة من Klipy").first().click();
    await expect(page.locator("article img.media")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.goto("/wins");
    await page.locator(".date-picker").click();
    await page.getByRole("button", { name: "اليوم", exact: true }).click();
    await expect(page.locator(".date-picker strong")).toBeVisible();
  } finally {
    await action(ctx, { op: "erase" });
  }
});

test("username login, profile spaces, consistent headers and feed sorting", async ({
  page,
}) => {
  const ctx = page.request;
  const name = `Lantern${crypto.randomUUID().slice(0, 8)}`;
  await signUp(ctx, name);
  try {
    await action(ctx, {
      op: "profile",
      profile: {
        role: "I have hepatitis",
        type: "B",
        course: "Chronic",
        interests: ["Gaming", "Sketching"],
        visible: ["interests"],
      },
    });
    await action(ctx, { op: "post", body: `popular ${name}` });
    const [post] = await entries(ctx, "feed");
    await action(ctx, { op: "react", id: post.id, body: "❤️" });
    await action(ctx, { op: "post", body: `recent ${name}` });
    await page.context().clearCookies();
    await page.goto("/login");
    await page.getByLabel("Email or username").fill(name);
    await page.locator("input[name=password]").fill("Example-demo-123");
    await page.getByRole("button", { name: "Log in" }).click();
    await page.waitForURL("**/feed", { timeout: 10000 });
    const first = page.locator("article.entry").first();
    await expect(first).toContainText(`recent ${name}`);
    await page.getByRole("button", { name: "Top", exact: true }).click();
    await expect(first).toContainText(`popular ${name}`);
    await page.locator("form.post textarea").fill(`fresh ${name}`);
    await page.locator("form.post button[type=submit]").click();
    await expect(first).toContainText(`fresh ${name}`);
    const width = await page.locator("header").evaluate((h) => h.clientWidth);
    await page.goto("/rules");
    await expect(page.locator("header")).toBeVisible();
    expect(await page.locator("header").evaluate((h) => h.clientWidth)).toBe(
      width,
    );
    await page.goto("/profile");
    await expect(page.getByRole("link", { name: "Gaming" })).toHaveAttribute(
      "href",
      "/spaces/gaming",
    );
    await expect(page.getByText("Sketching")).toBeVisible();
    await expect(page.getByText("Chronic")).toHaveCount(0);
    await page.goto("/settings");
    await expect(page.getByRole("button", { name: "Chronic" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  } finally {
    await ctx.post("/api/account", { headers, data: { op: "erase" } });
  }
});
