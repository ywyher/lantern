import { expect, test } from "@playwright/test";
import {
  actionResult,
  captureAction,
  card,
  confirm,
  createMember,
  deleteMember,
  replayAction,
  uniqueName,
} from "./helpers";

test("wins stay private until shared, and only their author decides", async ({
  browser,
}) => {
  const a = await createMember(browser, "WinA");
  const b = await createMember(browser, "WinB");
  const body = uniqueName("win");
  try {
    await a.page.goto("/wins");
    const form = a.page.getByRole("form");
    await form.getByRole("textbox").first().fill(body);
    await form.getByRole("button", { name: /Date/ }).click();
    await a.page.getByRole("button", { name: "Today", exact: true }).click();
    await form.getByRole("button", { name: "Save" }).click();
    const win = card(a.page, body);
    await expect(win.getByText("Private")).toBeVisible();
    await b.page.goto("/feed");
    await expect(b.page.getByRole("form")).toBeVisible();
    await expect(card(b.page, body)).toHaveCount(0);

    const share = await captureAction(a.page, '"shared":true', () =>
      confirm(a.page, win, "Share"),
    );
    await expect(
      win.getByRole("button", { name: "Make private" }),
    ).toBeVisible();
    await b.page.reload();
    await card(b.page, body)
      .getByRole("link", { name: /Comments/ })
      .click();
    await b.page.waitForURL(/\/wins\//);
    const reply = b.page.getByRole("form");
    await reply.getByRole("textbox").fill(`reply ${body}`);
    await reply.getByRole("button", { name: "Reply" }).click();
    await expect(card(b.page, `reply ${body}`)).toBeVisible();

    const hide = await captureAction(a.page, '"shared":false', () =>
      win.getByRole("button", { name: "Make private" }).click(),
    );
    await expect(win.getByText("Private")).toBeVisible();
    expect(await replayAction(b.page, share)).toContain("Invalid action");
    expect(await replayAction(b.page, hide)).toContain("Invalid action");
    // The page has started streaming by now, so check what it shows instead.
    const response = await b.page.reload();
    expect(await response?.text()).not.toContain(body);
    await expect(b.page.getByText("404")).toBeVisible();
    await expect(b.page.getByRole("article")).toHaveCount(0);
  } finally {
    for (const member of [a, b]) await deleteMember(member);
  }
});

test("shared anonymous letters never reveal their author", async ({
  browser,
}) => {
  const a = await createMember(browser, "LetA");
  const b = await createMember(browser, "LetB");
  const body = uniqueName("letter");
  try {
    await a.page.goto("/letters");
    const form = a.page.getByRole("form");
    await form.getByRole("textbox").fill(body);
    await expect(
      form.getByRole("checkbox", { name: "Anonymous" }),
    ).toBeChecked();
    await form.getByRole("checkbox", { name: "Share with members" }).click();
    await form.getByRole("button", { name: "Share", exact: true }).click();
    await expect(card(a.page, body)).toBeVisible();

    const entries = await actionResult(b.page, body, async () => {
      await b.page.goto("/letters/public");
      await expect(card(b.page, body)).toContainText("Anonymous");
    });
    const row = entries
      .split(/(?=\{"id":)/)
      .find((part) => part.includes(body));
    expect(row).toContain('"uid":null');
  } finally {
    for (const member of [a, b]) await deleteMember(member);
  }
});
