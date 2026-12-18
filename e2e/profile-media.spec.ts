import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { mediaUrl } from "../src/lib/utils/media";
import type { Directory } from "../src/types/community";

test("profile photo and banner crop, replace, visibility and removal", async ({
  page,
  browser,
}) => {
  const origin = process.env.APP_URL || "http://localhost:3000";
  const headers = { origin };
  const guest = await browser.newContext({ baseURL: origin });
  const other = await browser.newContext({ baseURL: origin });
  const name = `Pic${crypto.randomUUID().slice(0, 8)}`;
  const owner = page.request;
  const picture = {
    name: "sample.png",
    mimeType: "image/png",
    buffer: await sharp({
      create: { width: 900, height: 450, channels: 3, background: "#cc9955" },
    })
      .png()
      .withMetadata()
      .toBuffer(),
  };
  try {
    for (const [i, ctx] of [owner, other.request].entries()) {
      const username = name + i;
      expect(
        (
          await ctx.post("/api/auth/sign-up/email", {
            headers,
            data: {
              name: username,
              email: `${username}@example.test`,
              password: "Example-demo-123",
            },
          })
        ).ok(),
      ).toBe(true);
      expect(
        (
          await ctx.post("/api/account", {
            headers,
            data: { op: "profile", profile: {} },
          })
        ).ok(),
      ).toBe(true);
    }
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/profile");
    async function upload(field: "image" | "banner") {
      const input = page.locator(
        field === "image" ? ".profile-photo" : ".profile-cover",
      );
      await input.locator("input").setInputFiles(picture);
      const dialog = page.getByRole("dialog");
      await expect(dialog.locator(".cropper img").first()).toBeVisible({
        timeout: 12000,
      });
      await dialog.getByRole("button", { name: "Zoom in" }).click();
      await dialog.getByRole("button", { name: "Crop and save" }).click();
      await expect(dialog).toBeHidden({ timeout: 12000 });
      await expect(input.locator("img")).toBeVisible();
      const data: Directory = await (
        await other.request.get("/api/directory")
      ).json();
      const key = data.people.find((p) => p.name === `${name}0`)?.[field];
      if (!key) throw Error(`Missing ${field}`);
      const file = await other.request.get(mediaUrl(key));
      expect(file.status()).toBe(200);
      expect((await guest.request.get(mediaUrl(key))).status()).toBe(404);
      expect((await sharp(await file.body()).metadata()).exif).toBeUndefined();
      return key;
    }
    const first = await upload("image");
    const next = await upload("image");
    expect(next).not.toBe(first);
    expect((await owner.get(mediaUrl(first))).status()).toBe(404);
    const banner = await upload("banner");
    expect(
      (
        await other.request.post("/api/account", {
          headers,
          data: { op: "profileMedia", field: "banner", key: banner },
        })
      ).status(),
    ).toBe(400);
    page.on("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Remove banner" }).click();
    await expect(page.locator(".profile-cover img")).toHaveCount(0);
    expect((await owner.get(mediaUrl(banner))).status()).toBe(404);
    const uid = (await (await owner.get("/api/account")).json()).me.id;
    await other.request.post("/api/directory", {
      headers,
      data: { op: "block", id: uid },
    });
    expect((await other.request.get(mediaUrl(next))).status()).toBe(404);
  } finally {
    for (const ctx of [owner, other.request])
      await ctx.post("/api/account", { headers, data: { op: "erase" } });
    await other.close();
    await guest.close();
  }
});
