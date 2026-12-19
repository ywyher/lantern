import { expect, test } from "@playwright/test";
import { deleteMember, origin, password, uniqueName } from "./helpers";

test("Arabic phone signup, live space chat, menu and export", async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: origin,
    viewport: { width: 375, height: 812 },
  });
  const page = await context.newPage();
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") problems.push(message.text());
  });
  const name = uniqueName("Demo");
  await page.goto("/");
  await page.getByRole("button", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByRole("link", { name: "انضم إلى المجتمع" }).click();
  await page.locator("input[name=name]").fill(name);
  await page.locator("input[name=email]").fill(`${name}@example.test`);
  await page.locator("input[name=password]").fill(password);
  await page.getByRole("button", { name: "انضم إلى المجتمع" }).click();
  await page.waitForURL("**/onboarding");
  try {
    await page.getByRole("button", { name: "هنا لأتعلّم" }).click();
    await page.getByRole("button", { name: "التالي" }).click();
    await page.getByRole("button", { name: "الموسيقى", exact: true }).click();
    await page.getByRole("button", { name: "التالي" }).click();
    await page.getByRole("button", { name: "التالي" }).click();
    await page.getByRole("link", { name: "إنهاء" }).click();
    await page.waitForURL("**/feed");

    await page.goto("/spaces/music?tab=Chat");
    const reader = await context.newPage();
    await reader.goto("/spaces/music?tab=Chat");
    await expect(reader.getByRole("log")).toBeVisible();
    await page.getByRole("form").getByRole("textbox").fill(`مرحبا ${name}`);
    await page.getByRole("button", { name: "إرسال" }).click();
    await expect(reader.getByText(`مرحبا ${name}`)).toBeVisible({
      timeout: 3000,
    });
    await reader.close();

    const menu = page.getByRole("button", { name: /المزيد/ });
    await menu.click();
    await page
      .getByRole("dialog")
      .getByRole("link", { name: "إنجازات صغيرة" })
      .click();
    await page.waitForURL("**/wins");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const data = await (await page.request.get("/api/account/export")).json();
    expect(data.name).toBe(name);
    expect(data.space_messages).toHaveLength(1);
    expect(problems).toEqual([]);
  } finally {
    await deleteMember({ name, page });
  }
});
