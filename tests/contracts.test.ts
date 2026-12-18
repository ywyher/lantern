/// <reference types="bun" />
import { expect, test } from "bun:test";
import { command } from "../src/lib/commands";
import { intents, roles, spaces, stages } from "../src/lib/community";
import { entryFilter } from "../src/lib/entries";
import { translate } from "../src/lib/locale";
import { ar } from "../src/lib/locales/ar";
import { en } from "../src/lib/locales/en";

test("both catalogs cover the same keys and all preset profile options", () => {
  expect(Object.keys(ar).sort()).toEqual(Object.keys(en).sort());
  for (const option of [...spaces, ...roles, ...stages, ...intents]) {
    expect(translate(true).label(option)).not.toBe(option);
  }
  expect(translate(true).label("Hand lettering")).toBe("Hand lettering");
});
test("journal requests default to private and letters to anonymous", () => {
  expect(command.parse({ op: "letter", body: "Hello" })).toMatchObject({
    shared: false,
    anon: true,
  });
  expect(command.parse({ op: "win", body: "Hello" })).toMatchObject({
    shared: false,
  });
});
test("mutations reject missing targets and profile owner overrides", () => {
  expect(command.safeParse({ op: "dm", body: "hello" }).success).toBe(false);
  expect(
    command.safeParse({
      op: "profileMedia",
      field: "image",
      key: null,
      uid: "another",
    }).success,
  ).toBe(false);
  expect(
    command.safeParse({
      op: "profileMedia",
      field: "banner",
      key: "https://example.com",
    }).success,
  ).toBe(false);
  expect(entryFilter.safeParse({ scope: "everything" }).success).toBe(false);
});
