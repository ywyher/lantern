import { expect, type Page, test } from "@playwright/test";
import sharp from "sharp";
import {
  actionResult,
  captureAction,
  confirm,
  createMember,
  deleteMember,
  picture,
  replayAction,
} from "./helpers";

async function crop(page: Page, label: string) {
  await page
    .locator(`input[type=file][aria-label="${label}"]`)
    .setInputFiles(await picture());
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Zoom in" }).click();
  await dialog.getByRole("button", { name: "Crop and save" }).click();
  await expect(dialog).toBeHidden();
  const image = page.getByRole("button", { name: label }).locator("img");
  await expect(image).toBeVisible();
  return new URL((await image.getAttribute("src")) ?? "", page.url()).href;
}

test("profile pictures crop, replace, hide and remove", async ({ browser }) => {
  const a = await createMember(browser, "CropA", {
    viewport: { width: 375, height: 812 },
  });
  const b = await createMember(browser, "CropB");
  const status = async (page: Page, url: string) =>
    (await page.request.get(url)).status();
  try {
    await a.page.goto("/profile");
    const first = await crop(a.page, "Change profile picture");
    let next = first;
    const replace = await captureAction(a.page, '"field":"image"', async () => {
      next = await crop(a.page, "Change profile picture");
    });
    await expect
      .poll(async () => {
        const photo = a.page
          .getByRole("button", { name: "Change profile picture" })
          .locator("img");
        next = new URL((await photo.getAttribute("src")) ?? "", a.page.url())
          .href;
        return next;
      })
      .not.toBe(first);
    await expect.poll(() => status(a.page, first)).toBe(404);
    const shown = await b.page.request.get(next);
    expect(shown.status()).toBe(200);
    expect((await sharp(await shown.body()).metadata()).exif).toBeUndefined();
    expect(await replayAction(b.page, replace)).toContain("Invalid action");

    const banner = await crop(a.page, "Change banner");
    await confirm(a.page, a.page, "Remove banner");
    await expect.poll(() => status(a.page, banner)).toBe(404);

    await b.page.goto(`/user/${a.name}`);
    await confirm(b.page, b.page, "Block");
    await expect(b.page.getByText("Profile unavailable")).toBeVisible();
    expect(await status(b.page, next)).toBe(404);
  } finally {
    for (const member of [a, b]) await deleteMember(member);
  }
});

test("hidden health details stay off a member's profile", async ({
  browser,
}) => {
  const a = await createMember(browser, "HideA");
  const b = await createMember(browser, "HideB");
  try {
    await a.page.goto("/settings");
    await a.page.getByRole("button", { name: "I have hepatitis" }).click();
    await a.page.getByRole("button", { name: "Chronic", exact: true }).click();
    await a.page.getByRole("button", { name: "Gaming", exact: true }).click();
    await a.page.getByRole("checkbox", { name: "Interests" }).click();
    await a.page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(a.page.getByText("Saved")).toBeVisible();

    const directory = await actionResult(b.page, a.name, async () => {
      await b.page.goto(`/user/${a.name}`);
      await expect(
        b.page.getByRole("link", { name: "Gaming" }).first(),
      ).toHaveAttribute("href", "/spaces/gaming");
    });
    await expect(b.page.getByText("Chronic")).toHaveCount(0);
    const person = directory
      .split(/(?=\{"id":)/)
      .find((part) => part.includes(a.name));
    expect(person).toBeDefined();
    expect(person).not.toContain("Chronic");
  } finally {
    for (const member of [a, b]) await deleteMember(member);
  }
});
