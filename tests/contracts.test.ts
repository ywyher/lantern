/// <reference types="bun" />
import { expect, test } from "bun:test";
import { intents, roles, spaces, stages } from "../src/lib/community";
import { entryFilter } from "../src/lib/entries";
import { translate } from "../src/lib/locale";
import { ar } from "../src/lib/locales/ar";
import { en } from "../src/lib/locales/en";
import {
  directMessageSchema,
  letterSchema,
  profileMediaSchema,
  winSchema,
} from "../src/lib/schemas";

test("both catalogs cover the same keys and all preset profile options", () => {
  expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  for (const option of [...spaces, ...roles, ...stages, ...intents]) {
    expect(translate(true).label(option)).not.toBe(option);
  }
  expect(translate(true).label("Hand lettering")).toBe("Hand lettering");
});
test("journal requests default to private and letters to anonymous", () => {
  expect(letterSchema.parse({ body: "Hello" })).toMatchObject({
    shared: false,
    anon: true,
  });
  expect(winSchema.parse({ body: "Hello" })).toMatchObject({ shared: false });
});
test("mutations reject missing targets and profile owner overrides", () => {
  expect(directMessageSchema.safeParse({ body: "hello" }).success).toBe(false);
  expect(
    profileMediaSchema.safeParse({ field: "image", key: null, uid: "another" })
      .success,
  ).toBe(false);
  expect(
    profileMediaSchema.safeParse({
      field: "banner",
      key: "https://example.com",
    }).success,
  ).toBe(false);
  expect(entryFilter.safeParse({ scope: "everything" }).success).toBe(false);
});
