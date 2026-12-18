/// <reference types="bun" />
import { expect, test } from "bun:test";
import { defaults } from "../src/lib/community";
import { match, publicProfile, rank } from "../src/lib/policy";

test("visibility defaults to avatar and bio only", () => {
  const p = { ...defaults, type: "B", stage: "Cured", interests: ["Music"] };
  expect(publicProfile(p)).toEqual({ avatar: 0, bio: "" });
  expect(publicProfile({ ...p, visible: ["type"] })).toEqual({
    avatar: 0,
    bio: "",
    type: "B",
  });
});
test("matches require shared visible values", () => {
  const a = {
    type: "Prefer not to say",
    stage: "Prefer not to say",
    interests: ["Art"],
  };
  expect(match(a, a).score).toBe(3);
  expect(match(a, {}).score).toBe(0);
  expect(
    match({ type: "B", stage: "Cured" }, { type: "B", stage: "Cured" }).score,
  ).toBe(3);
});
test("ranking boosts communities, questions and recent posts", () => {
  const score = (goals: string[], follow = false, body = "hello") =>
    rank(0, follow, false, goals, body, 0);
  expect(score([], true)).toBeGreaterThan(score(["Just browse"], true));
  expect(score(["Ask questions"], false, "كيف؟")).toBeGreaterThan(score([]));
  expect(rank(86400000, false, false, [], "", 0)).toBeGreaterThan(
    score([], true),
  );
});
