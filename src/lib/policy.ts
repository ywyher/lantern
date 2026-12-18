import { sql } from "drizzle-orm";
import type { Profile } from "./community";
export const visible = (viewer: string) => sql`visible_content(${viewer})`;
export const allowed = (viewer: string, author: string) =>
  sql`allowed(${viewer},${author})`;
export function publicProfile(p: Profile): Partial<Profile> {
  const { bio, avatar, visible } = p;
  return {
    bio,
    avatar,
    ...Object.fromEntries(
      visible.filter((k) => k !== "spaces").map((k) => [k, p[k]]),
    ),
  };
}
// Both sides must disclose each matching signal. Uncertainty has no weight.
export function match(a: Partial<Profile>, b: Partial<Profile>) {
  const common = a.interests?.filter((t) => b.interests?.includes(t)) ?? [];
  const same = (k: "type" | "stage") =>
    !!a[k] &&
    !["Not sure", "Prefer not to say"].includes(a[k] || "") &&
    a[k] === b[k];
  return {
    common,
    type: same("type"),
    stage: same("stage"),
    score: common.length * 3 + Number(same("type")) * 2 + Number(same("stage")),
  };
}
// Bonuses expressed as hours so fresh posts eventually outrank old favorites.
export function rank(
  time: number,
  follow: boolean,
  friend: boolean,
  goals: string[],
  body: string,
  replies: number,
) {
  const variety = goals.includes("Just browse");
  return (
    time / 3600000 +
    ((follow ? 12 : 0) + (friend ? 18 : 0)) * (variety ? 0.25 : 1) +
    (goals.includes("Ask questions")
      ? Number(/[?؟]/.test(body)) * 8 + Math.min(6, replies)
      : 0) +
    (goals.includes("Make friends") && !friend ? 4 : 0) +
    (goals.includes("Share my experience") && !replies ? 3 : 0) +
    (goals.includes("Find understanding") ? Math.min(replies, 5) : 0)
  );
}
