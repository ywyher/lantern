import {
  type Browser,
  type BrowserContextOptions,
  expect,
  type Page,
  type Request,
} from "@playwright/test";
import sharp from "sharp";

export const origin = process.env.APP_URL || "http://localhost:3000";
export const password = "Example-demo-123";
export type Member = { name: string; page: Page };

export const uniqueName = (prefix: string) =>
  `${prefix}${crypto.randomUUID().slice(0, 8)}`;

// Each test member gets an address, since sign-up is rate limited by address.
const address = () =>
  `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 256)).join(".")}`;

export async function signUp(
  browser: Browser,
  prefix: string,
  options: BrowserContextOptions = {},
): Promise<Member> {
  const context = await browser.newContext({ baseURL: origin, ...options });
  const name = uniqueName(prefix);
  const response = await context.request.post("/api/auth/sign-up/email", {
    headers: { origin, "x-forwarded-for": address() },
    data: { name, email: `${name}@example.test`, password },
  });
  expect(response.status()).toBe(200);
  return { name, page: await context.newPage() };
}

/** Signs up and skips through onboarding. */
export async function createMember(
  browser: Browser,
  prefix: string,
  options?: BrowserContextOptions,
) {
  const member = await signUp(browser, prefix, options);
  const { page } = member;
  await page.goto("/onboarding");
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("link", { name: "Finish" }).click();
  await expect(page.getByRole("heading", { name: "Feed" })).toBeVisible();
  return member;
}

export async function deleteMember({ page }: Member) {
  await page.context().addCookies([{ name: "lang", value: "en", url: origin }]);
  await page.goto("/settings");
  await confirm(page, page, "Delete my account");
  await page.waitForURL(`${origin}/`);
  await page.context().close();
}

/** Presses a button, then the matching one in the confirmation dialog. */
export async function confirm(
  page: Page,
  scope: Pick<Page, "getByRole">,
  name: string,
) {
  await scope.getByRole("button", { name, exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name, exact: true })
    .click();
}

export const card = (page: Page, text: string) =>
  page.getByRole("article").filter({ hasText: text });

export async function post(page: Page, body: string) {
  const form = page.getByRole("form", { name: "What’s on your mind?" });
  await form.getByRole("textbox", { name: "What’s on your mind?" }).fill(body);
  await form.getByRole("button", { name: "Post", exact: true }).click();
  await expect(card(page, body)).toBeVisible();
}

export async function sendMessage(page: Page, body: string) {
  const editor = page.getByRole("textbox", { name: "Write a message" });
  await editor.fill(body);
  await editor.press("Enter");
}

/** Performs something in the interface and returns the action it called. */
export async function captureAction(
  page: Page,
  contains: string,
  perform: () => Promise<unknown>,
) {
  const [request] = await Promise.all([
    page.waitForRequest(
      (r) => !!r.headers()["next-action"] && !!r.postData()?.includes(contains),
    ),
    perform(),
  ]);
  return request;
}

/** Calls a captured action as another member, optionally with other input. */
export async function replayAction(
  page: Page,
  request: Request,
  edit: (body: string) => string = (body) => body,
) {
  const headers = request.headers();
  const response = await page.request.post(request.url(), {
    headers: {
      origin,
      accept: "text/x-component",
      "content-type": headers["content-type"],
      "next-action": headers["next-action"],
      "next-router-state-tree": headers["next-router-state-tree"],
    },
    data: edit(request.postData() ?? ""),
  });
  return response.text();
}

/**
 * Repeats the actions a page calls and returns the result with the text.
 * Chrome does not reliably keep the bodies of the original responses.
 */
export async function actionResult(
  page: Page,
  contains: string,
  perform: () => Promise<unknown>,
) {
  const requests: Request[] = [];
  const collect = (request: Request) => {
    if (request.headers()["next-action"]) requests.push(request);
  };
  page.on("request", collect);
  await perform();
  page.off("request", collect);
  for (const request of requests) {
    const result = await replayAction(page, request);
    if (result.includes(contains)) return result;
  }
  throw Error(`No action returned ${contains}`);
}

/** Connects two members through a profile request. Both end up in the chat. */
export async function connect(from: Member, to: Member) {
  await to.page.goto("/settings");
  await to.page.getByRole("switch", { name: /Allow message/ }).click();
  await to.page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(to.page.getByText("Saved")).toBeVisible();
  await from.page.goto(`/user/${to.name}`);
  await from.page.getByRole("button", { name: "Request a chat" }).click();
  await expect(from.page.getByRole("link", { name: "Pending" })).toBeVisible();
  await to.page.goto("/messages");
  await to.page.getByRole("button", { name: "Accept", exact: true }).click();
  await to.page.waitForURL(/room=/);
  await from.page.goto(to.page.url());
  for (const { page } of [from, to])
    await expect(page.getByRole("log")).toBeVisible();
}

export const picture = async (width = 900, height = 450) => ({
  name: "sample.png",
  mimeType: "image/png",
  buffer: await sharp({
    create: { width, height, channels: 3, background: "#cc9955" },
  })
    .png()
    .withMetadata()
    .toBuffer(),
});
