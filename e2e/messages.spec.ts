import { expect, test } from "@playwright/test";
import {
  captureAction,
  confirm,
  connect,
  createMember,
  deleteMember,
  replayAction,
  sendMessage,
} from "./helpers";

test("messages arrive live and stop after a block", async ({ browser }) => {
  const a = await createMember(browser, "MsgA");
  const b = await createMember(browser, "MsgB");
  const outsider = await createMember(browser, "MsgC");
  try {
    await connect(a, b);
    await sendMessage(a.page, "warm up");
    await expect(b.page.getByText("warm up")).toBeVisible();

    // Polling runs every 30 seconds, so only a live update can be this quick.
    const request = await captureAction(a.page, "quick hello", () =>
      sendMessage(a.page, "quick hello"),
    );
    await expect(b.page.getByText("quick hello")).toBeVisible({
      timeout: 2000,
    });
    await expect(
      a.page.getByRole("textbox", { name: "Write a message" }),
    ).toHaveValue("");

    expect(await replayAction(outsider.page, request)).toContain(
      "Invalid action",
    );
    await confirm(b.page, b.page, "Block");
    await expect(a.page.getByRole("log")).toHaveCount(0, { timeout: 2000 });
    expect(await replayAction(a.page, request)).toContain("Invalid action");
  } finally {
    for (const member of [a, b, outsider]) await deleteMember(member);
  }
});

test("requests are refused until a member allows them", async ({ browser }) => {
  const a = await createMember(browser, "ReqA");
  const b = await createMember(browser, "ReqB");
  const closed = await createMember(browser, "ReqC");
  try {
    await b.page.goto("/settings");
    const toggle = b.page.getByRole("switch", { name: /Allow message/ });
    await expect(toggle).not.toBeChecked();
    await toggle.click();
    await b.page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(b.page.getByText("Saved")).toBeVisible();

    await a.page.goto(`/user/${closed.name}`);
    await expect(
      a.page.getByRole("heading", { name: closed.name }),
    ).toBeVisible();
    await expect(
      a.page.getByRole("button", { name: "Request a chat" }),
    ).toHaveCount(0);

    await a.page.goto(`/user/${b.name}`);
    const request = await captureAction(a.page, "fromProfile", () =>
      a.page.getByRole("button", { name: "Request a chat" }).click(),
    );
    await expect(a.page.getByRole("link", { name: "Pending" })).toBeVisible();
    // A second request to the same member is refused too.
    expect(await replayAction(a.page, request)).toContain("Invalid action");
    await b.page.goto("/messages");
    await b.page.getByRole("button", { name: "Decline" }).click();
    await expect(b.page.getByText(a.name)).toHaveCount(0);
  } finally {
    for (const member of [a, b, closed]) await deleteMember(member);
  }
});
