import { expect, test } from "@playwright/test";
import sharp from "sharp";
import {
  captureAction,
  card,
  createMember,
  deleteMember,
  password,
  picture,
  post,
  replayAction,
  uniqueName,
} from "./helpers";

test("posts, replies, notifications and reports", async ({ browser }) => {
  const a = await createMember(browser, "PostA");
  const b = await createMember(browser, "PostB");
  const body = uniqueName("post");
  try {
    await post(a.page, body);
    await card(a.page, body)
      .getByRole("link", { name: /Comments/ })
      .click();
    await a.page.waitForURL(/\/posts\//);
    await b.page.goto(a.page.url());
    const form = b.page.getByRole("form");
    await form.getByRole("textbox").fill(`Comment ${body}`);
    await form.getByRole("button", { name: "Reply", exact: true }).click();
    const comment = card(b.page, `Comment ${body}`);
    await expect(comment).toBeVisible();

    const draft = form.getByRole("textbox");
    await draft.fill("Keep this draft");
    await comment.getByRole("button", { name: "Reply", exact: true }).click();
    await expect(draft).toHaveValue("Keep this draft");
    await form.getByRole("button", { name: /Cancel/ }).click();
    await expect(draft).toHaveValue("Keep this draft");

    await a.page.goto("/notifications");
    await a.page
      .getByRole("link")
      .filter({ hasText: `Comment ${body}` })
      .click();
    const highlighted = a.page.locator("article[data-highlight]");
    await expect(highlighted).toContainText(`Comment ${body}`);
    await highlighted.getByRole("button", { name: "Report" }).click();
    const dialog = a.page.getByRole("dialog");
    await dialog.getByRole("textbox").fill("Testing reports");
    await dialog.getByRole("button", { name: "Send" }).click();
    await expect(a.page.getByText("Report sent")).toBeVisible();

    // Only the author can edit, even by calling the action directly.
    await a.page.goto("/feed");
    const mine = card(a.page, body);
    await mine.getByRole("button", { name: "Edit" }).click();
    await mine.getByRole("textbox").fill(`${body} edited`);
    const edit = await captureAction(a.page, "edited", () =>
      mine.getByRole("button", { name: "Save" }).click(),
    );
    await expect(card(a.page, `${body} edited`)).toBeVisible();
    expect(await replayAction(b.page, edit)).toContain("Invalid action");
    await b.page.goto("/admin/moderation");
    await expect(b.page.getByText("Testing reports")).toHaveCount(0);
  } finally {
    for (const member of [a, b]) await deleteMember(member);
  }
});

test("images lose metadata and GIFs wait for consent", async ({ browser }) => {
  const a = await createMember(browser, "PicA");
  const body = uniqueName("photo");
  const gif = "https://media.klipy.com/sample.gif";
  try {
    const form = a.page.getByRole("form");
    const file = form.getByLabel("Image", { exact: true });
    await file.setInputFiles(await picture(80, 50));
    await expect(form.getByAltText("Attachment preview")).toBeVisible();
    await form.getByRole("button", { name: "Remove attachment" }).click();
    await expect(form.getByAltText("Attachment preview")).toHaveCount(0);
    await file.setInputFiles(await picture(80, 50));
    const request = await captureAction(a.page, body, () => post(a.page, body));
    const image = card(a.page, body).getByAltText("Shared image");
    await expect(image).toBeVisible();
    const src = (await image.getAttribute("src")) ?? "";
    const stored = await a.page.request.get(src);
    expect((await sharp(await stored.body()).metadata()).exif).toBeUndefined();
    const guest = await browser.newContext();
    const url = new URL(src, a.page.url()).href;
    expect((await guest.request.get(url)).status()).toBe(404);
    await guest.close();

    let loads = 0;
    await a.page.route(gif, (route) => {
      loads++;
      return route.abort();
    });
    const result = await replayAction(a.page, request, (data) => {
      const [input] = JSON.parse(data);
      const { key: _key, ...rest } = input;
      const choice = { url: gif, width: 60, height: 40 };
      return JSON.stringify([{ ...rest, body: `gif ${body}`, gif: choice }]);
    });
    expect(result).toContain('"error":null');
    await a.page.reload();
    const load = card(a.page, `gif ${body}`).getByRole("button", {
      name: "Load GIF from Klipy",
    });
    await expect(load).toBeVisible();
    expect(loads).toBe(0);
    await load.click();
    await expect.poll(() => loads).toBeGreaterThan(0);
  } finally {
    await deleteMember(a);
  }
});

test("username login and feed sorting", async ({ browser }) => {
  const a = await createMember(browser, "Sort");
  try {
    await post(a.page, `popular ${a.name}`);
    const heart = card(a.page, `popular ${a.name}`).getByRole("button", {
      name: /Heart|❤️/,
    });
    await heart.click();
    await expect(heart).toHaveAttribute("aria-pressed", "true");
    await post(a.page, `recent ${a.name}`);
    await a.page.context().clearCookies();
    await a.page.goto("/login");
    await a.page.getByLabel("Email or username").fill(a.name);
    await a.page.locator("input[name=password]").fill(password);
    await a.page.getByRole("button", { name: "Log in" }).click();
    await a.page.waitForURL("**/feed");
    const own = a.page.getByRole("article").filter({ hasText: a.name });
    await expect(own.first()).toContainText(`recent ${a.name}`);
    await a.page.getByRole("button", { name: "Top", exact: true }).click();
    await expect(own.first()).toContainText(`popular ${a.name}`);
  } finally {
    await deleteMember(a);
  }
});
